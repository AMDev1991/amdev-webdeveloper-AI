/* ============================================================
   wdevAI · núcleo del IDE
   Archivos virtuales, CodeMirror, vista previa, consola y guardado.
   ============================================================ */
(function () {
    'use strict';

    var I18n = window.WDevI18n;
    var STORAGE_KEY = 'wdevai-project-v1';
    var PREVIEW_KEY = 'wdevai-preview-device';

    var DEFAULT_FILES = [
        {
            name: 'index.html',
            content: '<!DOCTYPE html>\n<html lang="es">\n<head>\n    <meta charset="UTF-8">\n    <meta name="viewport" content="width=device-width, initial-scale=1.0">\n    <meta name="description" content="Mi proyecto creado con wdevAI: Web Development + IA.">\n    <title>Mi proyecto · wdevAI</title>\n    <link rel="stylesheet" href="styles.css">\n</head>\n<body>\n    <header class="site-header">\n        <div class="wrap header-inner">\n            <a class="logo" href="#">mi<span>proyecto</span></a>\n            <nav>\n                <a href="#features">Características</a>\n                <a href="#contact">Contacto</a>\n            </nav>\n        </div>\n    </header>\n\n    <main>\n        <section class="hero">\n            <div class="wrap">\n                <p class="badge">Hecho con wdevAI</p>\n                <h1>Construyendo el futuro con <span>código e IA</span></h1>\n                <p class="lead">Un punto de partida simple, rápido y listo para convertirlo en algo grande.</p>\n                <div class="actions">\n                    <a class="btn" href="#features">Ver más</a>\n                    <a class="btn ghost" href="#contact">Contacto</a>\n                </div>\n            </div>\n        </section>\n\n        <section id="features" class="features wrap">\n            <article class="card">\n                <h2>01 · Rápido</h2>\n                <p>HTML, CSS y JavaScript sin configuración ni instalaciones.</p>\n            </article>\n            <article class="card">\n                <h2>02 · Inteligente</h2>\n                <p>Pide código al asistente y aplícalo directamente en el editor.</p>\n            </article>\n            <article class="card">\n                <h2>03 · Tuyo</h2>\n                <p>Exporta el proyecto o guárdalo en tu navegador.</p>\n            </article>\n        </section>\n\n        <section id="contact" class="contact">\n            <div class="wrap">\n                <h2>¿Hablamos de tu proyecto?</h2>\n                <p>Escribe aquí tu mensaje y empieza a construir.</p>\n                <button class="btn" id="hello-btn">Decir hola</button>\n            </div>\n        </section>\n    </main>\n\n    <footer class="site-footer">\n        <div class="wrap">© <span id="year">2026</span> Mi proyecto · wdevAI by amdev</div>\n    </footer>\n\n    <script src="app.js"><\/script>\n</body>\n</html>\n'
        },
        {
            name: 'styles.css',
            content: ':root {\n    --bg: #050505;\n    --card: #121212;\n    --text: #ffffff;\n    --muted: #a0a0a0;\n    --accent: #e31837;\n    --border: rgba(255,255,255,.1);\n}\n\n* { box-sizing: border-box; margin: 0; padding: 0; }\n\nbody {\n    background: var(--bg);\n    color: var(--text);\n    font-family: Montserrat, system-ui, sans-serif;\n    line-height: 1.6;\n}\n\n.wrap { width: min(1100px, 92%); margin: 0 auto; }\n\n.site-header {\n    position: sticky; top: 0; z-index: 10;\n    background: rgba(5,5,5,.9);\n    backdrop-filter: blur(8px);\n    border-bottom: 1px solid var(--border);\n}\n\n.header-inner {\n    display: flex; align-items: center; justify-content: space-between;\n    padding: 16px 0;\n}\n\n.logo { font-weight: 900; font-size: 1.2rem; letter-spacing: -.5px; }\n.logo span { color: var(--accent); }\n\nnav { display: flex; gap: 20px; }\nnav a { color: var(--muted); font-size: .8rem; text-transform: uppercase; text-decoration: none; }\nnav a:hover { color: #fff; }\n\n.hero {\n    padding: 110px 0;\n    background: radial-gradient(circle at 70% 30%, rgba(227,24,55,.2), transparent 60%);\n}\n\n.badge {\n    display: inline-block; color: var(--accent);\n    font-size: .75rem; font-weight: 700;\n    text-transform: uppercase; letter-spacing: 2px;\n    margin-bottom: 18px;\n}\n\n.hero h1 { font-size: clamp(2.2rem, 6vw, 4rem); line-height: 1.1; text-transform: uppercase; }\n.hero h1 span { color: var(--accent); }\n.lead { color: var(--muted); max-width: 560px; margin: 20px 0 30px; }\n\n.actions { display: flex; gap: 12px; flex-wrap: wrap; }\n\n.btn {\n    display: inline-block; border: 0; border-radius: 5px;\n    background: var(--accent); color: #fff;\n    padding: 12px 24px; font-weight: 700;\n    text-transform: uppercase; letter-spacing: 1px;\n    cursor: pointer; text-decoration: none;\n}\n.btn:hover { background: #ff4d6d; }\n.btn.ghost { background: transparent; border: 2px solid #fff; }\n.btn.ghost:hover { background: #fff; color: #000; }\n\n.features { padding: 70px 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 18px; }\n.card { background: var(--card); border: 1px solid var(--border); border-radius: 10px; padding: 28px; }\n.card h2 { color: var(--accent); font-size: 1rem; margin-bottom: 10px; }\n.card p { color: var(--muted); font-size: .9rem; }\n\n.contact { padding: 80px 0; background: linear-gradient(135deg, rgba(227,24,55,.1), var(--bg) 60%); }\n.contact h2 { text-transform: uppercase; margin-bottom: 10px; }\n.contact p { color: var(--muted); margin-bottom: 24px; }\n\n.site-footer { border-top: 1px solid var(--border); padding: 24px 0; color: #666; font-size: .75rem; text-align: center; }\n\n@media (max-width: 600px) {\n    nav { display: none; }\n    .hero { padding: 70px 0; }\n}\n'
        },
        {
            name: 'app.js',
            content: '// Tu lógica va aquí. Prueba la consola desde el panel inferior.\ndocument.addEventListener("DOMContentLoaded", function () {\n    console.log("wdevAI · proyecto cargado correctamente");\n\n    var year = document.getElementById("year");\n    if (year) year.textContent = new Date().getFullYear();\n\n    var button = document.getElementById("hello-btn");\n    if (button) {\n        button.addEventListener("click", function () {\n            console.log("¡Hola desde tu proyecto web + IA!");\n            button.textContent = "¡Hola! 👋";\n        });\n    }\n});\n'
        },
        {
            name: 'README.md',
            content: '# Mi proyecto\n\nCreado con **wdevAI** · Web Development + IA by amdev.\n\n## Archivos\n\n- `index.html` — estructura y semántica.\n- `styles.css` — diseño, colores y responsive.\n- `app.js` — interactividad.\n\n## Uso\n\nPulsa **Ejecutar** (Ctrl+Enter) para ver la vista previa. Los mensajes de `console.log` aparecen en la pestaña **Consola**.\n\nPide código al asistente IA con la barra lateral derecha y usa **Aplicar al archivo** para insertarlo donde esté el cursor.\n'
        }
    ];

    var state = {
        project: null,
        activeId: null,
        openTabs: [],
        dirtyIds: [],
        editor: null,
        suppressChange: false,
        saveTimer: null,
        previewTimer: null,
        device: 'desktop',
        dock: 'preview',
        consoleCount: 0,
        modalCleanup: null
    };

    var el = {};

    /* ---------- UTILIDADES ---------- */
    function uid() {
        return 'f-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
    }

    function t(key, vars) { return I18n.t(key, vars); }

    function escapeHtml(value) {
        return String(value == null ? '' : value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function clone(value) { return JSON.parse(JSON.stringify(value)); }

    function freshDefaultProject() {
        return {
            name: 'mi-proyecto',
            files: DEFAULT_FILES.map(function (file) {
                return { id: uid(), name: file.name, content: file.content };
            })
        };
    }

    function loadProject() {
        try {
            var raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return freshDefaultProject();
            var data = JSON.parse(raw);
            if (!data || !Array.isArray(data.files) || !data.files.length) return freshDefaultProject();
            var seen = {};
            data.files = data.files.filter(function (file) {
                return file && typeof file.name === 'string' && typeof file.content === 'string';
            }).map(function (file) {
                var id = file.id && !seen[file.id] ? file.id : uid();
                seen[id] = true;
                return { id: id, name: file.name, content: file.content };
            });
            if (!data.files.length) return freshDefaultProject();
            data.name = typeof data.name === 'string' && data.name.trim() ? data.name : 'mi-proyecto';
            return { name: data.name, files: data.files };
        } catch (e) {
            return freshDefaultProject();
        }
    }

    function persist(immediate) {
        clearTimeout(state.saveTimer);
        el.saveState.classList.add('saving');
        el.saveState.textContent = t('status.saving');
        state.saveTimer = setTimeout(function () {
            try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state.project)); } catch (e) { /* sin almacenamiento */ }
            state.dirtyIds = [];
            el.saveState.classList.remove('saving');
            el.saveState.textContent = t('status.saved');
            renderTabs();
            window.dispatchEvent(new CustomEvent('wdevai:fileschange'));
        }, immediate ? 0 : 450);
    }

    function fileById(id) {
        for (var i = 0; i < state.project.files.length; i++) {
            if (state.project.files[i].id === id) return state.project.files[i];
        }
        return null;
    }

    function activeFile() { return fileById(state.activeId); }

    function fileByName(name) {
        for (var i = 0; i < state.project.files.length; i++) {
            if (state.project.files[i].name.toLowerCase() === String(name).toLowerCase()) return state.project.files[i];
        }
        return null;
    }

    function extOf(name) {
        var parts = String(name).split('.');
        return parts.length > 1 ? parts.pop().toLowerCase() : 'txt';
    }

    function modeOf(name) {
        var ext = extOf(name);
        if (ext === 'html' || ext === 'htm' || ext === 'xml' || ext === 'vue' || ext === 'svg') return 'htmlmixed';
        if (ext === 'css' || ext === 'scss' || ext === 'less') return 'css';
        if (ext === 'js' || ext === 'mjs' || ext === 'jsx' || ext === 'tsx' || ext === 'json' || ext === 'ts') return 'javascript';
        return 'text/plain';
    }

    function langLabel(name) {
        var ext = extOf(name);
        return ext === 'htm' ? 'HTML' : ext.toUpperCase();
    }

    /* ---------- TOASTS ---------- */
    function toast(message) {
        if (!message) return;
        var node = document.createElement('div');
        node.className = 'toast';
        node.textContent = message;
        el.toastStack.appendChild(node);
        setTimeout(function () {
            node.classList.add('out');
            setTimeout(function () { if (node.parentNode) node.parentNode.removeChild(node); }, 220);
        }, 2600);
    }

    /* ---------- MODAL ---------- */
    function closeModal() {
        if (!el.modal || el.modal.hidden) return;
        el.modal.hidden = true;
        var modalBox = el.modal.querySelector('.modal');
        if (modalBox) modalBox.classList.remove('modal-wide');
        if (state.modalCleanup) { state.modalCleanup(); state.modalCleanup = null; }
        document.body.style.overflow = '';
    }

    function showModal(options) {
        closeModal();
        el.modalTitle.textContent = options.title || '';
        el.modalBody.innerHTML = options.body || '';
        el.modalFooter.innerHTML = '';

        (options.buttons || []).forEach(function (config) {
            var button = document.createElement('button');
            button.type = 'button';
            button.className = 'btn-ide' + (config.className ? ' ' + config.className : '');
            button.textContent = config.label;
            button.addEventListener('click', function () {
                if (!config.action || config.action() !== false) closeModal();
            });
            el.modalFooter.appendChild(button);
        });

        el.modal.hidden = false;
        document.body.style.overflow = 'hidden';
        if (options.onOpen) state.modalCleanup = options.onOpen() || null;
        var firstInput = el.modalBody.querySelector('input, textarea');
        if (firstInput) { firstInput.focus(); firstInput.select && firstInput.select(); }
    }

    function inputModal(options) {
        showModal({
            title: options.title,
            body: '<div class="field"><label for="modal-input">' + escapeHtml(options.label) + '</label>' +
                '<input id="modal-input" type="text" value="' + escapeHtml(options.value || '') + '" placeholder="' + escapeHtml(options.placeholder || '') + '" spellcheck="false" autocomplete="off"></div>' +
                (options.help || ''),
            buttons: [
                { label: t('modal.cancel'), className: 'btn-ghost' },
                {
                    label: options.confirmLabel,
                    action: function () {
                        var value = document.getElementById('modal-input').value.trim();
                        return options.onConfirm(value);
                    }
                }
            ],
            onOpen: function () {
                function onKey(event) {
                    if (event.key === 'Enter') {
                        event.preventDefault();
                        document.querySelector('#modal-footer .btn-ide:last-child').click();
                    }
                }
                document.getElementById('modal-input').addEventListener('keydown', onKey);
                return function () { document.getElementById('modal-input').removeEventListener('keydown', onKey); };
            }
        });
    }

    /* ---------- EXPLORADOR Y PESTAÑAS ---------- */
    function renderExplorer() {
        el.explorerName.textContent = state.project.name;
        el.fileTree.innerHTML = state.project.files.map(function (file) {
            var ext = extOf(file.name);
            return '<li class="file-item' + (file.id === state.activeId ? ' active' : '') + '" data-id="' + file.id + '" role="treeitem" aria-selected="' + (file.id === state.activeId) + '" tabindex="0">' +
                '<span class="file-icon ' + escapeHtml(ext) + '">' + escapeHtml(ext.slice(0, 3).toUpperCase()) + '</span>' +
                '<span class="file-name" title="' + escapeHtml(file.name) + '">' + escapeHtml(file.name) + '</span>' +
                '<span class="file-actions">' +
                '<button type="button" data-action="rename" title="' + escapeHtml(t('modal.rename')) + '" aria-label="' + escapeHtml(t('modal.rename')) + '">✎</button>' +
                '<button type="button" data-action="delete" title="' + escapeHtml(t('confirm.delete.title')) + '" aria-label="' + escapeHtml(t('confirm.delete.title')) + '">✕</button>' +
                '</span></li>';
        }).join('');
    }

    function renderTabs() {
        el.tabs.innerHTML = state.openTabs.map(function (id) {
            var file = fileById(id);
            if (!file) return '';
            var dirty = state.dirtyIds.indexOf(id) >= 0 ? '<span class="tab-dirty" aria-hidden="true">•</span>' : '';
            return '<button class="tab' + (id === state.activeId ? ' active' : '') + '" type="button" role="tab" aria-selected="' + (id === state.activeId) + '" data-id="' + id + '">' +
                '<span class="file-icon ' + escapeHtml(extOf(file.name)) + '">' + escapeHtml(extOf(file.name).slice(0, 3).toUpperCase()) + '</span>' +
                '<span class="file-name">' + escapeHtml(file.name) + '</span>' + dirty + '</button>';
        }).join('');
    }

    function openFile(id, focus) {
        var file = fileById(id);
        if (!file) return;
        if (state.openTabs.indexOf(id) < 0) state.openTabs.push(id);
        state.activeId = id;

        if (state.editor) {
            state.suppressChange = true;
            state.editor.setValue(file.content);
            state.editor.setOption('mode', modeOf(file.name));
            state.suppressChange = false;
            state.editor.clearHistory();
        } else {
            el.editor.value = file.content;
        }

        el.editorEmpty.hidden = true;
        el.statusFile.textContent = file.name;
        el.statusLang.textContent = langLabel(file.name);
        el.aiContext.textContent = t('ai.context', { file: file.name });

        renderExplorer();
        renderTabs();
        window.dispatchEvent(new CustomEvent('wdevai:filechange', { detail: { name: file.name, id: file.id } }));
        if (focus && state.editor) state.editor.focus();
    }

    function closeActiveTab() {
        if (!state.activeId) return;
        var index = state.openTabs.indexOf(state.activeId);
        if (index >= 0) state.openTabs.splice(index, 1);
        var next = state.openTabs[index] || state.openTabs[index - 1] || null;
        state.activeId = null;
        if (next) {
            openFile(next);
        } else {
            el.editorEmpty.hidden = false;
            el.statusFile.textContent = '—';
            el.statusLang.textContent = '—';
            el.aiContext.textContent = '';
            renderExplorer();
            renderTabs();
        }
    }

    function createFile(name, content) {
        name = String(name || '').trim();
        if (!name) { toast(t('toast.nameRequired')); return null; }
        if (fileByName(name)) { toast(t('toast.nameExists')); return null; }
        var file = { id: uid(), name: name, content: content || '' };
        state.project.files.push(file);
        persist();
        openFile(file.id, true);
        window.dispatchEvent(new CustomEvent('wdevai:fileschange'));
        return file;
    }

    function setFileContent(name, content) {
        name = String(name || '').trim();
        var file = fileByName(name);
        if (!file) return createFile(name, content);
        file.content = content || '';
        state.dirtyIds = state.dirtyIds.filter(function (id) { return id !== file.id; });
        persist();
        if (state.activeId === file.id) openFile(file.id, false);
        renderPreview();
        window.dispatchEvent(new CustomEvent('wdevai:filechange', { detail: { name: file.name, id: file.id } }));
        window.dispatchEvent(new CustomEvent('wdevai:fileschange'));
        return file;
    }

    function replaceProject(files, name) {
        var list = (files || []).map(function (item) {
            return { id: uid(), name: String(item.name || 'archivo'), content: item.content || '' };
        });
        if (!list.length) return null;
        state.project.files = list;
        if (name) state.project.name = String(name);
        state.openTabs = [list[0].id];
        state.activeId = list[0].id;
        state.dirtyIds = [];
        persist();
        openFile(list[0].id, false);
        renderPreview();
        window.dispatchEvent(new CustomEvent('wdevai:fileschange'));
        return list[0];
    }

    function renameFile(id, name) {
        name = String(name || '').trim();
        if (!name) { toast(t('toast.nameRequired')); return; }
        var existing = fileByName(name);
        if (existing && existing.id !== id) { toast(t('toast.nameExists')); return; }
        var file = fileById(id);
        if (!file) return;
        file.name = name;
        if (state.editor) state.editor.setOption('mode', modeOf(name));
        el.statusFile.textContent = name;
        el.statusLang.textContent = langLabel(name);
        el.aiContext.textContent = t('ai.context', { file: name });
        persist();
        renderExplorer();
        renderTabs();
        toast(t('toast.fileRenamed'));
    }

    function deleteFile(id) {
        if (state.project.files.length <= 1) { toast(t('toast.cannotDeleteLast')); return; }
        var file = fileById(id);
        if (!file) return;
        showModal({
            title: t('confirm.delete.title'),
            body: '<p>' + escapeHtml(t('confirm.delete.body', { name: file.name })) + '</p>',
            buttons: [
                { label: t('modal.cancel'), className: 'btn-ghost' },
                {
                    label: t('confirm.delete.title'),
                    action: function () {
                        state.project.files = state.project.files.filter(function (item) { return item.id !== id; });
                        state.openTabs = state.openTabs.filter(function (item) { return item !== id; });
                        state.dirtyIds = state.dirtyIds.filter(function (item) { return item !== id; });
                        if (state.activeId === id) state.activeId = null;
                        persist();
                        if (state.activeId) {
                            openFile(state.activeId);
                        } else if (state.openTabs.length) {
                            openFile(state.openTabs[0]);
                        } else {
                            el.editorEmpty.hidden = false;
                            el.statusFile.textContent = '—';
                            renderTabs();
                        }
                        renderExplorer();
                        window.dispatchEvent(new CustomEvent('wdevai:fileschange'));
                        toast(t('toast.fileDeleted'));
                    }
                }
            ]
        });
    }

    /* ---------- VISTA PREVIA ---------- */
    function cleanUserHtml(html) {
        return html
            .replace(/<script\b[^>]*\bsrc\s*=\s*["'][^"']*["'][^>]*>\s*<\/script>/gi, '')
            .replace(/<link\b[^>]*\brel\s*=\s*["']stylesheet["'][^>]*>/gi, '');
    }

    function buildPreviewDocument() {
        var fw = window.WDevFrameworks && window.WDevFrameworks.getPreviewConfig
            ? window.WDevFrameworks.getPreviewConfig()
            : { head: '', scripts: '', userScriptType: '', sandbox: '' };

        var htmlFile = fileByName('index.html') ||
            state.project.files.filter(function (f) { return ['html', 'htm'].indexOf(extOf(f.name)) >= 0; })[0] ||
            state.project.files[0];
        var html = cleanUserHtml(htmlFile ? htmlFile.content : '<!DOCTYPE html><html><body></body></html>');

        var css = state.project.files.filter(function (f) { return ['css', 'scss', 'less'].indexOf(extOf(f.name)) >= 0; })
            .map(function (f) { return f.content; })
            .join('\n')
            .replace(/<\/style/gi, '<\\/style');

        var js = state.project.files.filter(function (f) { return ['js', 'mjs', 'jsx', 'tsx'].indexOf(extOf(f.name)) >= 0; })
            .map(function (f) { return f.content; })
            .join('\n')
            .replace(/<\/script/gi, '<\\/script');

        var relay = [
            '<script>(function () {',
            '  function fmt(value) {',
            '    if (typeof value === "string") return value;',
            '    if (value instanceof Error) return value.message;',
            '    try { return JSON.stringify(value); } catch (e) { return String(value); }',
            '  }',
            '  function send(kind, text) {',
            '    try { parent.postMessage({ source: "wdevai-preview", kind: kind, text: text }, "*"); } catch (e) {}',
            '  }',
            '  ["log", "info", "warn", "error"].forEach(function (kind) {',
            '    var original = console[kind];',
            '    console[kind] = function () {',
            '      send(kind, Array.prototype.map.call(arguments, fmt).join(" "));',
            '      if (original) original.apply(console, arguments);',
            '    };',
            '  });',
            '  window.addEventListener("error", function (event) {',
            '    var text = (event.message || "Error") + " (" + (event.lineno || 0) + ":" + (event.colno || 0) + ")";',
            '    if (event.error && event.error.stack) text += "\\n" + event.error.stack.split("\\n").slice(1, 3).join(" | ");',
            '    send("error", text);',
            '  });',
            '  window.addEventListener("unhandledrejection", function (event) {',
            '    send("error", "Promise: " + fmt(event.reason));',
            '  });',
            '})();<\/script>'
        ].join('\n');

        var baseTag = '<base href="' + String(location.href).replace(/"/g, '%22') + '">';
        var injected = baseTag + '\n' + (fw.head || '') + '\n<style data-wdevai="injected">\n' + css + '\n<\/style>';
        if (/<\/head>/i.test(html)) {
            html = html.replace(/<\/head>/i, function () { return injected + '\n</head>'; });
        } else {
            html = injected + '\n' + html;
        }

        var scriptType = fw.userScriptType ? ' type="' + fw.userScriptType + '"' : '';
        var scripts = (fw.scripts || '') + '\n' + relay + '\n<script' + scriptType + ' data-wdevai="user">\n' + js + '\n<\/script>';
        if (/<\/body>/i.test(html)) {
            html = html.replace(/<\/body>/i, function () { return scripts + '\n</body>'; });
        } else {
            html += '\n' + scripts;
        }

        return html;
    }

    function renderPreview() {
        clearTimeout(state.previewTimer);
        try {
            var fw = window.WDevFrameworks && window.WDevFrameworks.getPreviewConfig
                ? window.WDevFrameworks.getPreviewConfig()
                : null;
            if (fw && fw.sandbox) el.preview.setAttribute('sandbox', fw.sandbox);
            el.preview.srcdoc = buildPreviewDocument();
        } catch (e) {
            appendConsole('error', 'wdevAI: no se pudo generar la vista previa · ' + e.message);
        }
    }

    function queuePreview() {
        clearTimeout(state.previewTimer);
        state.previewTimer = setTimeout(renderPreview, 850);
    }

    /* Ejecución explícita: limpia consola/incidencias y avisa a extensiones. */
    function executeProject() {
        clearConsole(true);
        window.dispatchEvent(new Event('wdevai:clearproblems'));
        renderPreview();
        window.dispatchEvent(new Event('wdevai:run'));
    }

    function appendConsole(kind, text) {
        el.consolePlaceholder.hidden = true;
        var line = document.createElement('div');
        line.className = 'console-line is-' + kind;
        line.innerHTML = '<span class="console-kind">' + escapeHtml(t('console.' + kind)) + '</span><span>' + escapeHtml(text) + '</span>';
        el.consoleLines.appendChild(line);
        el.consoleBody.scrollTop = el.consoleBody.scrollHeight;
        state.consoleCount++;
        el.consoleCount.textContent = state.consoleCount;
        el.consoleCount.hidden = false;
    }

    function clearConsole(silent) {
        el.consoleLines.innerHTML = '';
        state.consoleCount = 0;
        el.consoleCount.hidden = true;
        el.consolePlaceholder.hidden = false;
        if (!silent) toast(t('console.cleared'));
    }

    function setDock(tab) {
        state.dock = ['preview', 'console', 'problems'].indexOf(tab) >= 0 ? tab : 'preview';
        el.dockTabs.forEach(function (button) {
            var active = button.getAttribute('data-dock') === state.dock;
            button.classList.toggle('active', active);
            button.setAttribute('aria-selected', String(active));
        });
        el.previewStage.hidden = state.dock !== 'preview';
        el.consoleBody.hidden = state.dock !== 'console';
        el.problemsBody.hidden = state.dock !== 'problems';
        el.previewTools.hidden = state.dock !== 'preview';
        el.clearConsole.hidden = state.dock === 'preview';
        el.app.classList.remove('dock-collapsed');
    }

    function setDevice(device) {
        state.device = device;
        el.previewStage.classList.remove('device-desktop', 'device-tablet', 'device-mobile');
        el.previewStage.classList.add('device-' + device);
        el.deviceButtons.forEach(function (button) {
            button.classList.toggle('active', button.getAttribute('data-device') === device);
        });
        try { localStorage.setItem(PREVIEW_KEY, device); } catch (e) { /* noop */ }
    }

    /* ---------- IMPORTAR / EXPORTAR ---------- */
    function exportProject() {
        var payload = {
            format: 'wdevai-project',
            version: 1,
            name: state.project.name,
            files: state.project.files.map(function (file) { return { name: file.name, content: file.content }; })
        };
        var blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
        var url = URL.createObjectURL(blob);
        var link = document.createElement('a');
        link.href = url;
        link.download = (state.project.name || 'wdevai') + '.wdevai.json';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
        toast(t('toast.exported'));
    }

    function importProject(file) {
        var reader = new FileReader();
        reader.onload = function () {
            try {
                var data = JSON.parse(reader.result);
                if (!data || !Array.isArray(data.files) || !data.files.length) throw new Error('formato');
                var files = data.files.filter(function (item) {
                    return item && typeof item.name === 'string' && typeof item.content === 'string';
                }).map(function (item) { return { id: uid(), name: item.name, content: item.content }; });
                if (!files.length) throw new Error('formato');
                state.project = {
                    name: typeof data.name === 'string' && data.name.trim() ? data.name : 'mi-proyecto',
                    files: files
                };
                state.openTabs = [];
                state.activeId = null;
                el.projectName.value = state.project.name;
                persist(true);
                openFile(files[0].id);
                renderExplorer();
                renderPreview();
                window.dispatchEvent(new CustomEvent('wdevai:fileschange'));
                toast(t('toast.imported'));
            } catch (e) {
                toast(t('toast.importError'));
            }
        };
        reader.readAsText(file);
    }

    /* ---------- PANEL ESQUERDA / DEREITA ---------- */
    function isMobile() { return window.innerWidth <= 980; }

    function togglePanel(which) {
        var app = el.app;
        if (which === 'explorer') {
            if (isMobile()) {
                app.classList.toggle('ai-open', false);
                app.classList.toggle('explorer-open');
            } else {
                app.classList.toggle('explorer-closed');
            }
        } else {
            if (isMobile()) {
                app.classList.toggle('explorer-open', false);
                app.classList.toggle('ai-open');
            } else {
                app.classList.toggle('ai-closed');
            }
        }
        var explorerVisible = isMobile() ? app.classList.contains('explorer-open') : !app.classList.contains('explorer-closed');
        var aiVisible = isMobile() ? app.classList.contains('ai-open') : !app.classList.contains('ai-closed');
        el.toggleExplorer.classList.toggle('active', explorerVisible);
        el.toggleAi.classList.toggle('active', aiVisible);
        el.toggleExplorer.setAttribute('aria-pressed', String(explorerVisible));
        el.toggleAi.setAttribute('aria-pressed', String(aiVisible));
    }

    function syncPanelsOnResize() {
        var app = el.app;
        if (isMobile()) {
            app.classList.remove('explorer-open', 'ai-open');
            el.toggleExplorer.classList.remove('active');
            el.toggleAi.classList.remove('active');
        } else {
            app.classList.remove('explorer-closed', 'ai-closed');
            el.toggleExplorer.classList.add('active');
            el.toggleAi.classList.add('active');
        }
    }

    /* ---------- EVENTOS ---------- */
    function bindEvents() {
        el.fileTree.addEventListener('click', function (event) {
            var actionBtn = event.target.closest('[data-action]');
            var item = event.target.closest('.file-item');
            if (!item) return;
            var id = item.getAttribute('data-id');
            if (actionBtn) {
                event.stopPropagation();
                if (actionBtn.getAttribute('data-action') === 'rename') {
                    inputModal({
                        title: t('modal.rename.title'),
                        label: t('modal.rename.label'),
                        value: fileById(id).name,
                        confirmLabel: t('modal.rename'),
                        onConfirm: function (value) { renameFile(id, value); return true; }
                    });
                } else {
                    deleteFile(id);
                }
                return;
            }
            openFile(id);
        });

        el.fileTree.addEventListener('keydown', function (event) {
            if (event.key !== 'Enter' && event.key !== ' ') return;
            var item = event.target.closest('.file-item');
            if (item) { event.preventDefault(); openFile(item.getAttribute('data-id')); }
        });

        el.tabs.addEventListener('click', function (event) {
            var tab = event.target.closest('.tab');
            if (tab) openFile(tab.getAttribute('data-id'));
        });

        el.closeTabBtn.addEventListener('click', closeActiveTab);

        el.newFileBtn.addEventListener('click', function () {
            inputModal({
                title: t('modal.newFile.title'),
                label: t('modal.newFile.label'),
                placeholder: t('modal.field.placeholder'),
                confirmLabel: t('modal.create'),
                onConfirm: function (value) { createFile(value); return true; }
            });
        });

        el.resetBtn.addEventListener('click', function () {
            showModal({
                title: t('confirm.reset.title'),
                body: '<p>' + escapeHtml(t('confirm.reset.body')) + '</p>',
                buttons: [
                    { label: t('modal.cancel'), className: 'btn-ghost' },
                    {
                        label: t('confirm.reset.title'),
                        action: function () {
                            state.project = freshDefaultProject();
                            state.openTabs = [];
                            state.activeId = null;
                            el.projectName.value = state.project.name;
                            persist(true);
                            openFile(state.project.files[0].id);
                            renderExplorer();
                            renderPreview();
                            window.dispatchEvent(new CustomEvent('wdevai:fileschange'));
                            toast(t('toast.projectReset'));
                        }
                    }
                ]
            });
        });

        el.projectName.addEventListener('change', function () {
            state.project.name = el.projectName.value.trim() || 'mi-proyecto';
            el.projectName.value = state.project.name;
            persist();
            renderExplorer();
        });

        el.saveBtn.addEventListener('click', function () { persist(true); toast(t('toast.saved')); });
        el.exportBtn.addEventListener('click', exportProject);
        el.importBtn.addEventListener('click', function () { el.importFile.click(); });
        el.importFile.addEventListener('change', function () {
            if (el.importFile.files && el.importFile.files[0]) importProject(el.importFile.files[0]);
            el.importFile.value = '';
        });

        el.runBtn.addEventListener('click', function () {
            setDock('preview');
            executeProject();
        });
        el.reloadPreview.addEventListener('click', renderPreview);
        el.clearConsole.addEventListener('click', function () {
            if (state.dock === 'console') clearConsole();
            else if (state.dock === 'problems') window.dispatchEvent(new Event('wdevai:clearproblems'));
        });

        el.dockTabs.forEach(function (button) {
            button.addEventListener('click', function () { setDock(button.getAttribute('data-dock')); });
        });
        el.deviceButtons.forEach(function (button) {
            button.addEventListener('click', function () { setDevice(button.getAttribute('data-device')); });
        });
        el.toggleDock.addEventListener('click', function () { el.app.classList.toggle('dock-collapsed'); });

        el.langButtons.forEach(function (button) {
            button.addEventListener('click', function () {
                I18n.setLang(button.getAttribute('data-lang'));
                el.saveState.textContent = t('status.saved');
                el.aiContext.textContent = activeFile() ? t('ai.context', { file: activeFile().name }) : '';
                renderExplorer();
            });
        });

        el.toggleExplorer.addEventListener('click', function () { togglePanel('explorer'); });
        el.toggleAi.addEventListener('click', function () { togglePanel('ai'); });

        el.modalClose.addEventListener('click', closeModal);
        el.modal.addEventListener('click', function (event) { if (event.target === el.modal) closeModal(); });

        window.addEventListener('resize', syncPanelsOnResize);

        window.addEventListener('message', function (event) {
            if (!event.data || event.data.source !== 'wdevai-preview') return;
            appendConsole(event.data.kind || 'log', String(event.data.text || ''));
        });

        window.addEventListener('wdevai:frameworkschange', renderPreview);

        document.addEventListener('keydown', function (event) {
            var mod = event.ctrlKey || event.metaKey;
            var key = event.key.toLowerCase();

            if (event.key === 'Escape') { closeModal(); return; }
            if (!mod) return;

            if (key === 's') {
                event.preventDefault();
                persist(true);
                toast(t('toast.saved'));
            } else if (key === 'enter' && event.shiftKey !== true && event.target !== el.aiInput) {
                event.preventDefault();
                setDock('preview');
                executeProject();
            } else if (key === 'b') {
                event.preventDefault();
                togglePanel('explorer');
            } else if (key === 'a' && event.shiftKey) {
                event.preventDefault();
                togglePanel('ai');
            }
        });
    }

    /* ---------- INICIALIZACIÓN ---------- */
    function cacheElements() {
        var ID_MAP = {
            explorerName: 'explorer-project-name',
            fileTree: 'file-tree',
            newFileBtn: 'new-file-btn',
            resetBtn: 'reset-btn',
            closeTabBtn: 'close-tab-btn',
            editorEmpty: 'editor-empty',
            previewTools: 'preview-tools',
            previewStage: 'preview-stage',
            previewFrameWrap: 'preview-frame-wrap',
            consoleBody: 'console-body',
            consoleLines: 'console-lines',
            consolePlaceholder: 'console-placeholder',
            consoleCount: 'console-count',
            clearConsole: 'clear-console',
            toggleDock: 'toggle-dock',
            reloadPreview: 'reload-preview',
            runBtn: 'run-btn',
            saveBtn: 'save-btn',
            saveState: 'save-state',
            exportBtn: 'export-btn',
            importBtn: 'import-btn',
            importFile: 'import-file',
            projectName: 'project-name',
            statusFile: 'status-file',
            statusLang: 'status-lang',
            statusCursor: 'status-cursor',
            aiContext: 'ai-context',
            toggleExplorer: 'toggle-explorer',
            toggleAi: 'toggle-ai',
            toastStack: 'toast-stack',
            modalTitle: 'modal-title',
            modalBody: 'modal-body',
            modalFooter: 'modal-footer',
            modalClose: 'modal-close',
            settingsBtn: 'settings-btn',
            aiInput: 'ai-input',
            problemsBody: 'problems-body',
            problemsLines: 'problems-lines',
            problemsPlaceholder: 'problems-placeholder',
            problemsCount: 'problems-count',
            statusProblems: 'status-problems',
            hintBtn: 'hint-btn',
            verifyBtn: 'verify-btn',
            debugBtn: 'debug-btn'
        };

        [
            'app', 'explorer', 'explorerName', 'fileTree', 'newFileBtn', 'resetBtn',
            'tabs', 'closeTabBtn', 'editor', 'editorEmpty', 'dock', 'dockTabs', 'previewTools',
            'previewStage', 'preview', 'previewFrameWrap', 'consoleBody', 'consoleLines',
            'consolePlaceholder', 'consoleCount', 'clearConsole', 'toggleDock', 'reloadPreview',
            'runBtn', 'saveBtn', 'saveState', 'exportBtn', 'importBtn', 'importFile',
            'projectName', 'statusFile', 'statusLang', 'statusCursor', 'aiContext',
            'toggleExplorer', 'toggleAi', 'langButtons', 'deviceButtons', 'toastStack',
            'modal', 'modalTitle', 'modalBody', 'modalFooter', 'modalClose', 'settingsBtn', 'aiInput',
            'problemsBody', 'problemsLines', 'problemsPlaceholder', 'problemsCount', 'statusProblems',
            'hintBtn', 'verifyBtn', 'debugBtn'
        ].forEach(function (name) {
            if (name === 'dockTabs' || name === 'langButtons' || name === 'deviceButtons') {
                var selector = name === 'dockTabs' ? '.dock-tab' : name === 'langButtons' ? '.lang-switch button' : '.device-switch button';
                el[name] = Array.prototype.slice.call(document.querySelectorAll(selector));
            } else {
                el[name] = document.getElementById(ID_MAP[name] || name);
            }
        });
    }

    function init() {
        I18n.init();
        cacheElements();
        state.project = loadProject();
        el.projectName.value = state.project.name;

        if (!window.CodeMirror) {
            toast('CodeMirror no disponible: usa el campo de texto simple.');
            el.editor.style.opacity = 1;
        } else {
            state.editor = CodeMirror.fromTextArea(el.editor, {
                mode: 'htmlmixed',
                theme: 'material-darker',
                lineNumbers: true,
                indentUnit: 2,
                tabSize: 2,
                lineWrapping: true,
                matchBrackets: true,
                autoCloseBrackets: true,
                styleActiveLine: false,
                scrollbarStyle: 'native',
                extraKeys: {
                    'Ctrl-S': function () { persist(true); toast(t('toast.saved')); },
                    'Cmd-S': function () { persist(true); toast(t('toast.saved')); },
                    'Ctrl-Enter': executeProject,
                    'Cmd-Enter': executeProject,
                    'Ctrl-Space': 'autocomplete',
                    'Cmd-Space': 'autocomplete'
                }
            });

            state.editor.on('change', function () {
                if (state.suppressChange) return;
                var file = activeFile();
                if (!file) return;
                file.content = state.editor.getValue();
                if (state.dirtyIds.indexOf(file.id) < 0) state.dirtyIds.push(file.id);
                persist();
                queuePreview();
                renderTabs();
            });

            state.editor.on('cursorActivity', function () {
                var cursor = state.editor.getCursor();
                el.statusCursor.textContent = 'Ln ' + (cursor.line + 1) + ', Col ' + (cursor.ch + 1);
            });
        }

        bindEvents();
        syncPanelsOnResize();

        var savedDevice = 'desktop';
        try { savedDevice = localStorage.getItem(PREVIEW_KEY) || 'desktop'; } catch (e) { /* noop */ }
        setDevice(savedDevice);
        setDock('preview');
        openFile(state.project.files[0].id);
        renderPreview();

        window.addEventListener('wdevai:langchange', function () {
            el.saveState.textContent = t('status.saved');
            renderExplorer();
        });

        /* API pública para el módulo de IA */
        window.WDevAI = {
            t: t,
            escapeHtml: escapeHtml,
            toast: toast,
            showModal: showModal,
            getProjectName: function () { return state.project.name; },
            getEditor: function () { return state.editor; },
            getMode: function () {
                var file = activeFile();
                return file ? modeOf(file.name) : 'text/plain';
            },
            setDock: setDock,
            jumpToLine: function (line, ch) {
                if (!state.editor) return;
                state.editor.setCursor({ line: Math.max(0, line - 1), ch: Math.max(0, ch || 0) });
                state.editor.focus();
            },
            getFiles: function () {
                return state.project.files.map(function (file) {
                    return { name: file.name, content: file.content };
                });
            },
            getActiveFile: function () {
                var file = activeFile();
                return file ? { name: file.name, content: file.content } : null;
            },
            createFile: createFile,
            setFileContent: setFileContent,
            replaceProject: replaceProject,
            getFileExt: function () {
                var file = activeFile();
                return file ? extOf(file.name) : '';
            },
            isJsx: function () {
                var file = activeFile();
                return !!file && ['jsx', 'tsx'].indexOf(extOf(file.name)) >= 0;
            },
            insertCode: function (code, language) {
                if (!code) return null;
                var file = activeFile();
                if (file && state.editor) {
                    var cursor = state.editor.getCursor();
                    state.editor.replaceRange(code.replace(/\s*$/, '') + '\n', cursor);
                    state.editor.focus();
                    toast(t('ai.inserted', { file: file.name }));
                    return file.name;
                }
                var ext = (language || 'txt').toLowerCase();
                if (ext === 'html' || ext === 'xml') ext = 'html';
                else if (ext === 'js' || ext === 'javascript') ext = 'js';
                else if (ext === 'css') ext = 'css';
                else ext = 'txt';
                var newName = 'ai-snippet.' + ext;
                var index = 2;
                while (fileByName(newName)) { newName = 'ai-snippet-' + index++ + '.' + ext; }
                var created = createFile(newName, code);
                return created ? created.name : null;
            },
            renderPreview: renderPreview
        };
        window.dispatchEvent(new Event('wdevai:ready'));
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
})();
