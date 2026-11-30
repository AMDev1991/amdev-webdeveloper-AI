/* ============================================================
   wdevAI · asistente IA
   Modo demo (plantillas locales) o API compatible con OpenAI.
   ============================================================ */
(function () {
    'use strict';

    var I18n = window.WDevI18n;
    var W = window.WDevAI;
    var CONFIG_KEY = 'wdevai-ai-config';

    var DEFAULTS = {
        endpoint: 'https://api.openai.com/v1/chat/completions',
        model: 'gpt-4o-mini',
        key: ''
    };

    var config = loadConfig();
    var busy = false;
    var codeSeq = 0;
    var codeStore = {};
    var el = {};
    var thinkingNode = null;

    function t(key, vars) { return I18n.t(key, vars); }

    function loadConfig() {
        try {
            var saved = JSON.parse(localStorage.getItem(CONFIG_KEY) || '{}');
            return {
                endpoint: typeof saved.endpoint === 'string' && saved.endpoint.trim() ? saved.endpoint.trim() : DEFAULTS.endpoint,
                model: typeof saved.model === 'string' && saved.model.trim() ? saved.model.trim() : DEFAULTS.model,
                key: typeof saved.key === 'string' ? saved.key.trim() : ''
            };
        } catch (e) {
            return Object.assign({}, DEFAULTS);
        }
    }

    function saveConfig(next) {
        config = next;
        try { localStorage.setItem(CONFIG_KEY, JSON.stringify(config)); } catch (e) { /* sin almacenamiento */ }
        updateMode();
    }

    function escapeHtml(value) {
        return String(value == null ? '' : value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function nl2br(value) { return value.split('\n').join('<br>'); }

    function inlineMarkup(value) {
        return value
            .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
            .replace(/`([^`]+)`/g, '<code>$1</code>');
    }

    function formatText(raw) {
        var lines = String(raw || '').split('\n');
        var out = [];
        var paragraph = [];
        var bullets = [];

        function flushParagraph() {
            if (paragraph.length) {
                out.push('<p>' + inlineMarkup(nl2br(paragraph.join('\n'))) + '</p>');
                paragraph = [];
            }
        }
        function flushBullets() {
            if (bullets.length) {
                out.push('<ul>' + bullets.map(function (item) { return '<li>' + inlineMarkup(item) + '</li>'; }).join('') + '</ul>');
                bullets = [];
            }
        }

        lines.forEach(function (line) {
            var trimmed = line.trim();
            if (/^[-*]\s+/.test(trimmed)) {
                flushParagraph();
                bullets.push(escapeHtml(trimmed.replace(/^[-*]\s+/, '')));
            } else if (!trimmed) {
                flushParagraph();
                flushBullets();
            } else {
                flushBullets();
                paragraph.push(escapeHtml(line));
            }
        });
        flushParagraph();
        flushBullets();
        return out.join('');
    }

    /* ---------- CHAT ---------- */
    function addMessage(role, html, meta) {
        var wrapper = document.createElement('div');
        wrapper.className = 'ai-msg ' + role;
        var avatar = document.createElement('span');
        avatar.className = 'ai-avatar';
        avatar.textContent = role === 'user' ? (I18n.getLang() === 'en' ? 'YOU' : 'TÚ') : '✦';
        var body = document.createElement('div');
        body.className = 'msg-body';
        body.innerHTML = html;
        if (meta) {
            var metaNode = document.createElement('div');
            metaNode.className = 'msg-meta';
            metaNode.textContent = meta;
            body.appendChild(metaNode);
        }
        wrapper.appendChild(avatar);
        wrapper.appendChild(body);
        el.chat.appendChild(wrapper);
        el.chat.scrollTop = el.chat.scrollHeight;
        return body;
    }

    function renderAssistant(raw, meta, target) {
        var html = '';
        var pattern = /```([a-zA-Z0-9_-]*)\s*\n?([\s\S]*?)```/g;
        var cursor = 0;
        var match;

        while ((match = pattern.exec(raw)) !== null) {
            if (match.index > cursor) html += formatText(raw.slice(cursor, match.index));
            var lang = match[1] || 'text';
            var code = match[2].replace(/\s+$/, '');
            var id = 'code-' + (++codeSeq);
            codeStore[id] = { code: code, lang: lang };
            html += '<div class="code-card">' +
                '<div class="code-card-head">' +
                '<span class="code-lang">' + escapeHtml(lang) + '</span>' +
                '<button type="button" data-code-action="apply" data-code-id="' + id + '" title="' + escapeHtml(t('ai.apply')) + '">' + escapeHtml(t('ai.apply')) + '</button>' +
                '<button type="button" data-code-action="copy" data-code-id="' + id + '">' + escapeHtml(t('ai.copy')) + '</button>' +
                '</div><pre><code>' + escapeHtml(code) + '</code></pre></div>';
            cursor = pattern.lastIndex;
        }
        if (cursor < raw.length) html += formatText(raw.slice(cursor));

        if (target) {
            target.innerHTML = html || formatText(raw);
            if (meta) {
                var metaNode = document.createElement('div');
                metaNode.className = 'msg-meta';
                metaNode.textContent = meta;
                target.appendChild(metaNode);
            }
            return target;
        }
        return addMessage('assistant', html || formatText(raw), meta);
    }

    function showWelcome() {
        renderAssistant(t('ai.welcome') + '\n\n' + t('ai.welcomeDesc'), 'wdevAI by amdev');
    }

    function setBusy(value) {
        busy = value;
        el.send.disabled = value;
    }

    function thinking() {
        return addMessage('assistant', '<span class="typing-dots"><i></i><i></i><i></i></span> ' + escapeHtml(t('ai.thinking')));
    }

    function replaceThinking(raw, meta) {
        if (thinkingNode && thinkingNode.parentNode) {
            renderAssistant(raw, meta, thinkingNode);
        } else {
            renderAssistant(raw, meta);
        }
        thinkingNode = null;
    }

    /* ---------- MODO DEMO ---------- */
    function activeExt() {
        var file = W && W.getActiveFile ? W.getActiveFile() : null;
        if (!file) return 'html';
        var parts = file.name.split('.');
        return parts.length > 1 ? parts.pop().toLowerCase() : 'txt';
    }

    function demoReply(prompt) {
        var lower = prompt.toLowerCase();
        var ext = activeExt();
        var active = W && W.getActiveFile ? W.getActiveFile() : { name: 'index.html', content: '' };
        var intro = t('demo.intro', { file: active.name });

        function block(lang, code) {
            return '\n\n```' + lang + '\n' + code + '\n```';
        }

        if (/explic|explain|resumen|summary|qué hace|what does/.test(lower)) {
            var lines = active.content.split('\n').length;
            return t('demo.explainTitle', { file: active.name }) + '\n\n' +
                t('demo.explainBody', { lines: lines, chars: active.content.length });
        }

        if (/seo|meta|posicion|ranking/.test(lower)) {
            return t('demo.seo') + block('html',
                '<meta name="description" content="Describe tu página en menos de 160 caracteres.">\n' +
                '<meta property="og:title" content="Título para redes sociales">\n' +
                '<meta property="og:description" content="Resumen atractivo para compartir.">\n' +
                '<meta property="og:type" content="website">\n' +
                '<meta name="theme-color" content="#e31837">\n' +
                '<link rel="canonical" href="https://tu-dominio.com/">');
        }

        if (/chatbot|agente|openai|\bapi\b|\bbot(?!ón)\b|\bia\b/.test(lower)) {
            if (ext === 'css') {
                return t('demo.chatbot') + block('css',
                    '.chat-widget {\n  position: fixed;\n  right: 20px;\n  bottom: 20px;\n  width: min(340px, calc(100vw - 40px));\n  background: #121212;\n  border: 1px solid rgba(255,255,255,.1);\n  border-radius: 12px;\n  padding: 16px;\n  box-shadow: 0 20px 50px rgba(0,0,0,.5);\n}\n.chat-widget input {\n  width: 100%;\n  padding: 10px;\n  border-radius: 6px;\n  border: 1px solid #333;\n  background: #000;\n  color: #fff;\n}');
            }
            return t('demo.chatbot') + block('js',
                '// Ejemplo: usa tu propio backend para proteger la clave\n' +
                'async function askAI(message) {\n' +
                '  const response = await fetch("/api/chat", {\n' +
                '    method: "POST",\n' +
                '    headers: { "Content-Type": "application/json" },\n' +
                '    body: JSON.stringify({ message })\n' +
                '  });\n' +
                '  if (!response.ok) throw new Error("Error " + response.status);\n' +
                '  const data = await response.json();\n' +
                '  return data.answer;\n' +
                '}\n\n' +
                'document.querySelector("#chat-form")?.addEventListener("submit", async (event) => {\n' +
                '  event.preventDefault();\n' +
                '  const input = document.querySelector("#chat-input");\n' +
                '  const answer = await askAI(input.value);\n' +
                '  console.log(answer);\n' +
                '});');
        }

        if (/nav|men[uú]|menu|navegac|header/.test(lower)) {
            if (ext === 'js') {
                return t('demo.navbar') + block('js',
                    'const toggle = document.querySelector(".menu-toggle");\n' +
                    'const nav = document.querySelector(".site-nav");\n\n' +
                    'toggle?.addEventListener("click", () => {\n' +
                    '  const open = nav.classList.toggle("open");\n' +
                    '  toggle.setAttribute("aria-expanded", String(open));\n' +
                    '});');
            }
            if (ext === 'css') {
                return t('demo.navbar') + block('css',
                    '.site-header { display: flex; align-items: center; justify-content: space-between; padding: 16px 0; }\n' +
                    '.site-nav { display: flex; gap: 24px; }\n' +
                    '.menu-toggle { display: none; }\n\n' +
                    '@media (max-width: 700px) {\n' +
                    '  .menu-toggle { display: block; }\n' +
                    '  .site-nav { display: none; flex-direction: column; }\n' +
                    '  .site-nav.open { display: flex; }\n' +
                    '}');
            }
            return t('demo.navbar') + block('html',
                '<header class="site-header">\n' +
                '  <a class="logo" href="/">mi<span>web</span></a>\n' +
                '  <button class="menu-toggle" aria-expanded="false">☰</button>\n' +
                '  <nav class="site-nav" aria-label="Principal">\n' +
                '    <a href="#inicio">Inicio</a>\n' +
                '    <a href="#servicios">Servicios</a>\n' +
                '    <a href="#contacto">Contacto</a>\n' +
                '  </nav>\n' +
                '</header>');
        }

        if (/bot[oó]n|button|btn/.test(lower)) {
            if (ext === 'js') {
                return t('demo.button') + block('js',
                    'document.querySelector(".btn-demo")?.addEventListener("click", function () {\n' +
                    '  console.log("Botón pulsado");\n' +
                    '  this.classList.add("is-done");\n' +
                    '});');
            }
            if (ext === 'css') {
                return t('demo.button') + block('css',
                    '.btn-demo {\n  display: inline-flex;\n  align-items: center;\n  gap: 8px;\n  border: 0;\n  border-radius: 5px;\n  background: #e31837;\n  color: #fff;\n  padding: 12px 26px;\n  font-weight: 700;\n  text-transform: uppercase;\n  letter-spacing: 1px;\n  cursor: pointer;\n  transition: transform .2s, box-shadow .2s;\n}\n' +
                    '.btn-demo:hover { background: #ff4d6d; transform: translateY(-3px); box-shadow: 0 10px 20px rgba(227,24,55,.3); }\n' +
                    '.btn-demo:focus-visible { outline: 2px solid #fff; outline-offset: 3px; }\n' +
                    '.btn-demo:active { transform: translateY(0); }');
            }
            return t('demo.button') + block('html',
                '<button class="btn-demo" type="button">\n  Empezar ahora <span aria-hidden="true">→</span>\n</button>');
        }

        if (/landing|hero|p[aá]gina|section|secci[oó]n|web|site|portada/.test(lower)) {
            if (ext === 'css') {
                return t('demo.landing') + block('css',
                    '.hero {\n  min-height: 70vh;\n  display: grid;\n  place-items: center;\n  text-align: center;\n  padding: 80px 20px;\n  background: radial-gradient(circle at 50% 20%, rgba(227,24,55,.25), #050505 65%);\n}\n' +
                    '.hero h1 { font-size: clamp(2rem, 6vw, 4rem); line-height: 1.1; text-transform: uppercase; }\n' +
                    '.hero h1 span { color: #e31837; }\n' +
                    '.hero p { color: #a0a0a0; max-width: 560px; margin: 20px auto 30px; }');
            }
            if (ext === 'js') {
                return t('demo.landing') + block('js',
                    'document.querySelectorAll("[data-reveal]").forEach(function (element) {\n' +
                    '  const observer = new IntersectionObserver(function (entries) {\n' +
                    '    entries.forEach(function (entry) {\n' +
                    '      if (entry.isIntersecting) entry.target.classList.add("is-visible");\n' +
                    '    });\n' +
                    '  });\n' +
                    '  observer.observe(element);\n' +
                    '});');
            }
            return t('demo.landing') + block('html',
                '<section class="hero">\n' +
                '  <div class="hero-content">\n' +
                '    <p class="eyebrow">Web Development + IA</p>\n' +
                '    <h1>Construyendo el futuro con <span>código e IA</span></h1>\n' +
                '    <p>Soluciones rápidas, inteligentes y escalables para tu negocio.</p>\n' +
                '    <a class="btn" href="#contacto">Hablemos</a>\n' +
                '  </div>\n' +
                '</section>');
        }

        var fallbackCode = ext === 'css'
            ? '/* ' + t('demo.codeComment') + ' */\n.demo {\n  border: 1px solid rgba(255,255,255,.1);\n  border-radius: 10px;\n  padding: 24px;\n}'
            : ext === 'js'
                ? '// ' + t('demo.codeComment') + '\nconsole.log("wdevAI :: listo para crear");'
                : '<!-- ' + t('demo.codeComment') + ' -->\n<section class="demo">\n  <h2>Mi nueva sección</h2>\n  <p>Describe aquí el contenido.</p>\n</section>';

        return intro + '\n\n' + t('demo.default', { file: active.name }) + block(ext === 'html' ? 'html' : ext, fallbackCode);
    }

    /* ---------- API REAL ---------- */
    function requestApi(prompt) {
        var active = W && W.getActiveFile ? W.getActiveFile() : null;
        var files = W && W.getFiles ? W.getFiles() : [];
        var lang = I18n.getLang() === 'en' ? 'English' : 'Spanish';

        var system = [
            'You are wdevAI, a concise and pragmatic Web Development + AI assistant created by amdev.',
            'Reply in ' + lang + '.',
            'When you provide code, use fenced code blocks with the language name (html, css, js).',
            'Prefer working, accessible, responsive code. Never put real API keys in code.',
            'Active file: ' + (active ? active.name : 'none') + '.',
            'Project files: ' + files.map(function (f) { return f.name; }).join(', ') + '.'
        ].join(' ');

        var userText = prompt;
        if (active) {
            userText += '\n\n--- ' + active.name + ' ---\n' + active.content.slice(0, 7000);
        }

        return fetch(config.endpoint, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + config.key
            },
            body: JSON.stringify({
                model: config.model,
                temperature: 0.3,
                messages: [
                    { role: 'system', content: system },
                    { role: 'user', content: userText }
                ]
            })
        }).then(function (response) {
            if (!response.ok) {
                return response.text().then(function (body) {
                    var detail = body.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 180);
                    throw new Error(t('ai.errorApi', { code: response.status, msg: detail }));
                });
            }
            return response.json();
        }).then(function (data) {
            var content = data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
            if (!content) throw new Error(t('ai.error'));
            return content;
        });
    }

    /* ---------- ENVÍO ---------- */
    function sendPrompt(prompt) {
        prompt = String(prompt || '').trim();
        if (!prompt) { W.toast(t('ai.emptyPrompt')); return; }
        if (busy) { W.toast(t('ai.busy')); return; }

        addMessage('user', '<p>' + nl2br(escapeHtml(prompt)) + '</p>');
        setBusy(true);
        thinkingNode = thinking();

        el.input.value = '';
        autoResize();

        var finish = function (raw, meta) {
            replaceThinking(raw, meta);
            setBusy(false);
            el.chat.scrollTop = el.chat.scrollHeight;
        };

        if (!config.key) {
            setTimeout(function () { finish(demoReply(prompt), t('ai.demoTag')); }, 420);
            return;
        }

        requestApi(prompt).then(function (text) {
            finish(text, t('ai.apiTag', { model: config.model }));
        }).catch(function (error) {
            finish(t('ai.errorCors') + '\n\n`' + escapeHtml(error.message) + '`', 'wdevAI');
        });
    }

    function autoResize() {
        el.input.style.height = 'auto';
        el.input.style.height = Math.min(el.input.scrollHeight, 110) + 'px';
    }

    /* ---------- CONFIGURACIÓN ---------- */
    function openSettings() {
        W.showModal({
            title: t('modal.settings.title'),
            body: '<div class="field"><label for="cfg-endpoint">' + escapeHtml(t('modal.settings.endpoint')) + '</label>' +
                '<input id="cfg-endpoint" type="url" spellcheck="false" value="' + escapeHtml(config.endpoint) + '"></div>' +
                '<div class="field"><label for="cfg-model">' + escapeHtml(t('modal.settings.model')) + '</label>' +
                '<input id="cfg-model" type="text" spellcheck="false" value="' + escapeHtml(config.model) + '"></div>' +
                '<div class="field"><label for="cfg-key">' + escapeHtml(t('modal.settings.key')) + '</label>' +
                '<input id="cfg-key" type="password" autocomplete="off" placeholder="' + escapeHtml(t('modal.settings.keyPlaceholder')) + '" value="' + escapeHtml(config.key) + '">' +
                '<small>' + escapeHtml(t('modal.settings.keyHelp')) + '</small></div>' +
                '<p><small>' + escapeHtml(t('modal.settings.note')) + '</small></p>',
            buttons: [
                { label: t('modal.cancel'), className: 'btn-ghost' },
                {
                    label: t('modal.settings.about'),
                    className: 'btn-ghost',
                    action: function () { openAbout(); return false; }
                },
                {
                    label: t('modal.settings.clear'),
                    className: 'btn-danger',
                    action: function () {
                        saveConfig({ endpoint: config.endpoint, model: config.model, key: '' });
                        W.toast(t('toast.keyCleared'));
                    }
                },
                {
                    label: t('modal.save'),
                    action: function () {
                        var endpoint = document.getElementById('cfg-endpoint').value.trim();
                        var model = document.getElementById('cfg-model').value.trim();
                        var key = document.getElementById('cfg-key').value.trim();
                        if (!/^https?:\/\//i.test(endpoint)) endpoint = DEFAULTS.endpoint;
                        saveConfig({ endpoint: endpoint, model: model || DEFAULTS.model, key: key });
                        W.toast(t('toast.keySaved'));
                    }
                }
            ]
        });
    }

    function openAbout() {
        W.showModal({
            title: t('modal.settings.about'),
            body: t('modal.about.body'),
            buttons: [{ label: t('modal.close'), className: 'btn-ghost' }]
        });
    }

    function updateMode() {
        var connected = !!config.key;
        el.panel.classList.toggle('connected', connected);
        el.badge.classList.toggle('demo', !connected);
        el.badge.classList.toggle('connected', connected);
        el.badge.textContent = connected ? (I18n.getLang() === 'en' ? 'API CONNECTED' : 'API CONECTADA') : t('ai.badge');
        el.status.textContent = connected ? 'API' : 'DEMO';
    }

    /* ---------- EVENTOS ---------- */
    function bindEvents() {
        el.form.addEventListener('submit', function (event) {
            event.preventDefault();
            sendPrompt(el.input.value);
        });

        el.input.addEventListener('keydown', function (event) {
            if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
                event.preventDefault();
                sendPrompt(el.input.value);
            }
        });
        el.input.addEventListener('input', autoResize);

        el.quickPrompts.addEventListener('click', function (event) {
            var button = event.target.closest('button[data-prompt]');
            if (!button) return;
            el.input.value = t('quick.' + button.getAttribute('data-prompt'));
            autoResize();
            sendPrompt(el.input.value);
        });

        el.chat.addEventListener('click', function (event) {
            var button = event.target.closest('[data-code-action]');
            if (!button) return;
            var item = codeStore[button.getAttribute('data-code-id')];
            if (!item) return;

            if (button.getAttribute('data-code-action') === 'apply') {
                W.insertCode(item.code, item.lang);
            } else {
                var done = function () {
                    var label = button.textContent;
                    button.textContent = t('ai.copied');
                    setTimeout(function () { button.textContent = label; }, 1400);
                };
                if (navigator.clipboard && navigator.clipboard.writeText) {
                    navigator.clipboard.writeText(item.code).then(done).catch(function () { W.toast(t('ai.copy') + ': ' + item.code.slice(0, 40)); });
                } else {
                    var helper = document.createElement('textarea');
                    helper.value = item.code;
                    document.body.appendChild(helper);
                    helper.select();
                    try { document.execCommand('copy'); done(); } catch (e) { /* noop */ }
                    document.body.removeChild(helper);
                }
            }
        });

        el.settings.addEventListener('click', openSettings);
        el.noticeSettings.addEventListener('click', openSettings);

        window.addEventListener('wdevai:langchange', updateMode);
        window.addEventListener('wdevai:ready', function () {
            if (!W) W = window.WDevAI;
        });
    }

    function init() {
        el.panel = document.getElementById('ai-panel');
        el.badge = document.getElementById('ai-badge');
        el.status = document.getElementById('status-ai');
        el.noticeSettings = document.getElementById('ai-notice-settings');
        el.quickPrompts = document.getElementById('quick-prompts');
        el.chat = document.getElementById('chat');
        el.form = document.getElementById('ai-form');
        el.input = document.getElementById('ai-input');
        el.send = document.getElementById('ai-send');
        el.settings = document.getElementById('settings-btn');
        el.context = document.getElementById('ai-context');
        W = window.WDevAI;

        if (!W || !el.chat) return;
        bindEvents();
        updateMode();
        showWelcome();
        el.context.textContent = W.getActiveFile() ? t('ai.context', { file: W.getActiveFile().name }) : '';
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
})();
