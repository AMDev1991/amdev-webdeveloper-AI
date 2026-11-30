/* wdevAI · textos ES/EN (misma idea que el selector de idioma de amdev) */
(function () {
    'use strict';

    var DICT = {
        es: {
            'confirm.reset.title': 'Restablecer proyecto',
            'confirm.reset.body': 'Se perderán los archivos actuales y volverán los ejemplos iniciales. ¿Continuar?',
            'confirm.delete.title': 'Eliminar archivo',
            'confirm.delete.body': '¿Eliminar «{name}»? Esta acción no se puede deshacer.',
            'modal.newFile.title': 'Nuevo archivo',
            'modal.newFile.label': 'Nombre del archivo',
            'modal.rename.title': 'Renombrar archivo',
            'modal.rename.label': 'Nuevo nombre',
            'modal.field.placeholder': 'ej. componentes.css',
            'modal.create': 'Crear',
            'modal.rename': 'Renombrar',
            'modal.cancel': 'Cancelar',
            'modal.save': 'Guardar',
            'modal.close': 'Cerrar',
            'modal.settings.title': 'Configuración de IA',
            'modal.settings.endpoint': 'Endpoint compatible con OpenAI',
            'modal.settings.model': 'Modelo',
            'modal.settings.key': 'Clave API',
            'modal.settings.keyHelp': 'Se guarda solo en este navegador (localStorage) y se envía directamente al endpoint. No hay servidor intermedio.',
            'modal.settings.keyPlaceholder': 'sk-... (dejar vacío para modo demo)',
            'modal.settings.note': 'El endpoint debe permitir peticiones CORS desde el navegador. Ejemplos: OpenAI, OpenRouter, Groq, Ollama con CORS.',
            'modal.settings.clear': 'Quitar clave',
            'modal.settings.about': 'Acerca de wdevAI',
            'modal.about.body': '<p><strong>wdevAI</strong> es un IDE web para <strong>Web Development + IA</strong>, creado por <strong>amdev</strong> (Alex M. Mesa).</p><p>Editor con resaltado de sintaxis, vista previa en vivo, consola y asistente IA. Todo funciona en tu navegador: los archivos se guardan en <code>localStorage</code>.</p><p>El asistente tiene dos modos:</p><ul><li><strong>Demo:</strong> plantillas locales sin clave ni conexión.</li><li><strong>API:</strong> conecta cualquier endpoint compatible con OpenAI desde Configuración.</li></ul><p class="about-brand">Desarrollador Web + IA · <a href="https://amdev1991.github.io/amdev-webdeveloper-AI/" target="_blank" rel="noopener noreferrer">Ver web de amdev ↗</a></p>',
            'toast.fileCreated': 'Archivo creado',
            'toast.fileRenamed': 'Archivo renombrado',
            'toast.fileDeleted': 'Archivo eliminado',
            'toast.projectReset': 'Proyecto restablecido',
            'toast.saved': 'Proyecto guardado',
            'toast.exported': 'Proyecto exportado',
            'toast.imported': 'Proyecto importado',
            'toast.importError': 'No se pudo importar: JSON no válido',
            'toast.nameRequired': 'Escribe un nombre de archivo',
            'toast.nameExists': 'Ya existe un archivo con ese nombre',
            'toast.cannotDeleteLast': 'El proyecto necesita al menos un archivo',
            'toast.keySaved': 'Configuración guardada',
            'toast.keyCleared': 'Clave eliminada: modo demo activado',
            'toast.applied': 'Código aplicado al archivo',
            'toast.noCode': 'El mensaje no contiene bloques de código',
            'status.saved': 'Guardado',
            'status.saving': 'Guardando…',
            'console.title': 'Consola',
            'console.cleared': 'Consola limpiada',
            'console.log': 'log',
            'console.error': 'error',
            'console.warn': 'aviso',
            'console.info': 'info',
            'ai.welcome': '¡Hola! Soy tu asistente de wdevAI.',
            'ai.welcomeDesc': 'Pídeme una sección, código, explicaciones o ideas para tu proyecto. Puedo insertar el código directamente en el archivo activo.',
            'ai.context': 'Contexto: {file}',
            'ai.thinking': 'Pensando…',
            'ai.error': 'No se pudo completar la petición',
            'ai.errorApi': 'Error de la API ({code}): {msg}',
            'ai.errorCors': 'La petición falló. Revisa el endpoint, la clave y que permita CORS desde el navegador.',
            'ai.apply': 'Aplicar al archivo',
            'ai.copy': 'Copiar',
            'ai.copied': 'Copiado',
            'ai.inserted': 'Código insertado en {file}',
            'ai.demoTag': 'Plantilla local · modo demo',
            'ai.apiTag': 'Respuesta de {model}',
            'ai.emptyPrompt': 'Escribe una petición o elige una sugerencia.',
            'ai.busy': 'Espera la respuesta actual…',
            'ai.badge': 'MODO DEMO',
            'quick.landing': 'Crea una sección hero/landing atractiva con título, botón y estilos',
            'quick.button': 'Crea un botón llamativo con estados hover y focus',
            'quick.navbar': 'Crea una barra de navegación responsive con menú móvil',
            'quick.chatbot': 'Añade un ejemplo de chatbot usando una API de IA con fetch',
            'quick.seo': 'Mejora el SEO de esta página: meta tags y estructura semántica',
            'quick.explain': 'Explica qué hace este archivo y cómo mejorarlo',
            'quick.file': 'Explicar archivo',
            'demo.intro': 'He generado una plantilla local para «{file}». Conecta una API en Configuración para respuestas reales.',
            'demo.explainTitle': 'Resumen de {file}',
            'demo.explainBody': 'Tiene {lines} líneas y {chars} caracteres. Revisa la semántica, separa estilos y lógica en archivos distintos y comprueba la accesibilidad (etiquetas, contraste y foco).',
            'demo.seo': 'Añade estos meta tags dentro de <head> y usa un único <h1> con encabezados jerárquicos.',
            'demo.landing': 'Sección landing creada con estilos incluidos. Personaliza los textos y el enlace del botón.',
            'demo.button': 'Botón con estados hover, focus y active. Puedes cambiar el color del acento en CSS.',
            'demo.navbar': 'Navegación con breakpoint móvil. Añade el JavaScript del archivo app.js si quieres desplegar el menú.',
            'demo.chatbot': 'Ejemplo de petición a una API compatible con OpenAI. Nunca expongas tu clave en código público: usa un backend o la configuración local de wdevAI.',
            'demo.default': 'Plantilla de ejemplo para {file}. Ajústala a tu proyecto y pide mejoras específicas.',
            'demo.codeComment': 'Generado por wdevAI (modo demo)',
            'ext.verify': 'Verificar código',
            'ext.autocomplete': 'Autocompletar',
            'ext.debug': 'Depurar',
            'ext.problems.none': 'Sin incidencias',
            'ext.problems.one': '1 incidencia',
            'ext.problems.many': '{n} incidencias',
            'ext.toast.noissues': 'Sin incidencias en el archivo activo',
            'ext.toast.breakpoint': 'Punto de ruptura insertado (debugger;)',
            'ext.toast.verified': 'Verificación: {result}',
            'ext.jump': 'Ir a la línea {line}',
            'ext.severity.error': 'error',
            'ext.severity.warning': 'aviso',
            'ext.severity.info': 'info',
            'lint.html.lang': 'Falta el atributo lang en <html>',
            'lint.html.title': 'Falta <title> dentro de <head>',
            'lint.html.viewport': 'Falta el meta viewport para diseño responsive',
            'lint.html.alt': 'La imagen necesita un atributo alt',
            'lint.html.dupId': 'ID duplicado: "{id}"',
            'lint.html.unclosed': 'Etiqueta <{tag}> sin cerrar',
            'lint.html.mismatch': 'Se esperaba </{expected}> pero se encontró </{found}>',
            'lint.html.deprecated': 'Etiqueta obsoleta: <{tag}>',
            'lint.html.inlineStyle': 'Evita estilos en línea; usa un archivo CSS',
            'lint.html.heading': 'Salto de encabezado: h{from} → h{to}',
            'lint.css.brace': 'Llave "{" sin cerrar',
            'lint.css.strayBrace': 'Llave "}" sin apertura',
            'lint.css.semicolon': 'Posible falta de ";" al final de la declaración',
            'lint.css.important': 'Uso de !important; revisa la especificidad',
            'lint.js.syntax': 'Error de sintaxis: {msg}',
            'lint.js.looseEq': 'Usa === en lugar de ==',
            'lint.js.var': 'Prefiere let/const en lugar de var',
            'lint.js.console': 'console.log en código de producción',
            'lint.js.todo': 'TODO pendiente',
            'lint.js.debugger': 'Sentencia debugger activa',
            'lint.js.jsx': 'JSX: Babel compila en la vista previa; sintaxis no verificada aquí',
            'fw.react.desc': 'Componentes con JSX. Babel compila en el navegador.',
            'fw.vue.desc': 'Vue global: plantillas y reactividad sin build.',
            'fw.alpine.desc': 'Directivas x-data, x-show y x-on en HTML.',
            'fw.htmx.desc': 'Peticiones AJAX con atributos hx-get, hx-post, etc.',
            'fw.tailwind.desc': 'Utilidades Tailwind generadas en el navegador.',
            'fw.bootstrap.desc': 'CSS y componentes JS de Bootstrap 5.',
            'fw.jquery.desc': 'Selección DOM y AJAX clásico.',
            'fw.api.desc': 'Rutas /api/* simuladas con fetch y WDevBackend.route().',
            'fw.sqljs.desc': 'SQLite embebido (ASM) con initSqlJs().',
            'fw.storage.desc': 'IndexedDB con localForage (habilita same-origin).',
            'fw.toast.saved': 'Frameworks actualizados · vista previa recargada',
            'fw.toast.example': 'Ejemplo api-test.js creado',
            'fw.amui.desc': 'Base AMUI: tokens, botones, tarjetas, tablas y formularios, más componentes y datos.',
            'fw.amui.interactive.desc': '35 elementos interactivos: navbar, modal, carrusel, comandos y más.',
            'fw.amui.store.desc': 'Tienda Pro, anuncios animados y carrito local.',
            'fw.amui.lite.desc': 'CSS mínimo gratuito, sin JavaScript ni dependencias.',
            'fw.amui.note': 'AMUI es el framework propio de amdev y se sirve desde assets/vendor/amui. Marca los módulos que quieras y usa las acciones de abajo para empezar o descargar un HTML único.',
            'fw.amui.starter': 'Insertar plantilla AMUI',
            'fw.amui.deploy': 'Descargar HTML único',
            'fw.amui.starter.title': 'Reemplazar archivos de ejemplo',
            'fw.amui.starter.confirm': 'La plantilla sobrescribirá {files}. ¿Continuar?',
            'fw.amui.starter.replace': 'Reemplazar y abrir',
            'fw.amui.toast': 'Plantilla AMUI lista · archivos actualizados',
            'fw.amui.deploy.done': 'HTML único descargado (wdevai-site.html)',
            'fw.amui.deploy.error': 'No se pudo generar el HTML. Sirve el IDE por HTTP.',
            'tpl.note': 'Elige una base y pulsa Aplicar. Se reemplazarán los archivos del proyecto y se activarán los frameworks que cada plantilla necesita.',
            'tpl.toast': 'Plantilla {name} aplicada',
            'tpl.confirm.title': 'Aplicar plantilla',
            'tpl.confirm.body': 'La plantilla {name} reemplazará todos los archivos actuales. ¿Continuar?',
            'tpl.confirm.apply': 'Aplicar plantilla',
            'tpl.amuiLanding.desc': 'Landing de una sola página con AMUI base e interactivo.',
            'tpl.reactDashboard.desc': 'React 18 con JSX, estado, métricas y tareas. Incluye AMUI.',
            'tpl.reactCatalog.desc': 'React 18 con búsqueda, filtro y carrito. Incluye AMUI.',
            'tpl.vueCatalog.desc': 'Vue 3 global con plantillas, computed y eventos. Incluye AMUI.',
            'tpl.alpinePanel.desc': 'Directivas x-data, x-for y x-show sin build. Incluye AMUI.',
            'tpl.htmxApi.desc': 'HTMX contra la API REST local con respuestas HTML. Incluye AMUI.'
        },
        en: {
            'confirm.reset.title': 'Reset project',
            'confirm.reset.body': 'Current files will be lost and the starter examples restored. Continue?',
            'confirm.delete.title': 'Delete file',
            'confirm.delete.body': 'Delete “{name}”? This cannot be undone.',
            'modal.newFile.title': 'New file',
            'modal.newFile.label': 'File name',
            'modal.rename.title': 'Rename file',
            'modal.rename.label': 'New name',
            'modal.field.placeholder': 'e.g. components.css',
            'modal.create': 'Create',
            'modal.rename': 'Rename',
            'modal.cancel': 'Cancel',
            'modal.save': 'Save',
            'modal.close': 'Close',
            'modal.settings.title': 'AI settings',
            'modal.settings.endpoint': 'OpenAI-compatible endpoint',
            'modal.settings.model': 'Model',
            'modal.settings.key': 'API key',
            'modal.settings.keyHelp': 'Stored only in this browser (localStorage) and sent straight to the endpoint. There is no middle server.',
            'modal.settings.keyPlaceholder': 'sk-... (leave empty for demo mode)',
            'modal.settings.note': 'The endpoint must allow browser CORS requests. Examples: OpenAI, OpenRouter, Groq, Ollama with CORS.',
            'modal.settings.clear': 'Remove key',
            'modal.settings.about': 'About wdevAI',
            'modal.about.body': '<p><strong>wdevAI</strong> is a web IDE for <strong>Web Development + AI</strong>, built by <strong>amdev</strong> (Alex M. Mesa).</p><p>Syntax-highlighted editor, live preview, console and AI assistant. Everything runs in your browser: files are saved in <code>localStorage</code>.</p><p>The assistant has two modes:</p><ul><li><strong>Demo:</strong> local templates, no key or connection.</li><li><strong>API:</strong> connect any OpenAI-compatible endpoint in Settings.</li></ul><p class="about-brand">Web Developer + AI · <a href="https://amdev1991.github.io/amdev-webdeveloper-AI/" target="_blank" rel="noopener noreferrer">Visit amdev site ↗</a></p>',
            'toast.fileCreated': 'File created',
            'toast.fileRenamed': 'File renamed',
            'toast.fileDeleted': 'File deleted',
            'toast.projectReset': 'Project reset',
            'toast.saved': 'Project saved',
            'toast.exported': 'Project exported',
            'toast.imported': 'Project imported',
            'toast.importError': 'Import failed: invalid JSON',
            'toast.nameRequired': 'Enter a file name',
            'toast.nameExists': 'A file with that name already exists',
            'toast.cannotDeleteLast': 'The project needs at least one file',
            'toast.keySaved': 'Settings saved',
            'toast.keyCleared': 'Key removed: demo mode enabled',
            'toast.applied': 'Code applied to file',
            'toast.noCode': 'The message has no code blocks',
            'status.saved': 'Saved',
            'status.saving': 'Saving…',
            'console.title': 'Console',
            'console.cleared': 'Console cleared',
            'console.log': 'log',
            'console.error': 'error',
            'console.warn': 'warn',
            'console.info': 'info',
            'ai.welcome': 'Hi! I’m your wdevAI assistant.',
            'ai.welcomeDesc': 'Ask me for a section, code, explanations or ideas for your project. I can insert the code straight into the active file.',
            'ai.context': 'Context: {file}',
            'ai.thinking': 'Thinking…',
            'ai.error': 'Request could not be completed',
            'ai.errorApi': 'API error ({code}): {msg}',
            'ai.errorCors': 'Request failed. Check the endpoint, key and browser CORS support.',
            'ai.apply': 'Apply to file',
            'ai.copy': 'Copy',
            'ai.copied': 'Copied',
            'ai.inserted': 'Code inserted into {file}',
            'ai.demoTag': 'Local template · demo mode',
            'ai.apiTag': 'Response from {model}',
            'ai.emptyPrompt': 'Write a request or pick a suggestion.',
            'ai.busy': 'Wait for the current response…',
            'ai.badge': 'DEMO MODE',
            'quick.landing': 'Create an attractive hero/landing section with title, button and styles',
            'quick.button': 'Create a striking button with hover and focus states',
            'quick.navbar': 'Create a responsive navigation bar with mobile menu',
            'quick.chatbot': 'Add a chatbot example using an AI API with fetch',
            'quick.seo': 'Improve this page SEO: meta tags and semantic structure',
            'quick.explain': 'Explain what this file does and how to improve it',
            'quick.file': 'Explain file',
            'demo.intro': 'I generated a local template for “{file}”. Connect an API in Settings for real answers.',
            'demo.explainTitle': 'Summary of {file}',
            'demo.explainBody': 'It has {lines} lines and {chars} characters. Check semantics, split styles and logic into separate files and review accessibility (labels, contrast and focus).',
            'demo.seo': 'Add these meta tags inside <head> and use a single <h1> with hierarchical headings.',
            'demo.landing': 'Landing section created with styles included. Customize the texts and button link.',
            'demo.button': 'Button with hover, focus and active states. You can change the accent color in CSS.',
            'demo.navbar': 'Navigation with a mobile breakpoint. Add the JavaScript from app.js if you want a collapsible menu.',
            'demo.chatbot': 'Example request to an OpenAI-compatible API. Never expose your key in public code: use a backend or wdevAI local settings.',
            'demo.default': 'Example template for {file}. Adapt it to your project and ask for specific improvements.',
            'demo.codeComment': 'Generated by wdevAI (demo mode)',
            'ext.verify': 'Check code',
            'ext.autocomplete': 'Autocomplete',
            'ext.debug': 'Debug',
            'ext.problems.none': 'No issues',
            'ext.problems.one': '1 issue',
            'ext.problems.many': '{n} issues',
            'ext.toast.noissues': 'No issues in the active file',
            'ext.toast.breakpoint': 'Breakpoint inserted (debugger;)',
            'ext.toast.verified': 'Check result: {result}',
            'ext.jump': 'Go to line {line}',
            'ext.severity.error': 'error',
            'ext.severity.warning': 'warning',
            'ext.severity.info': 'info',
            'lint.html.lang': 'Missing lang attribute on <html>',
            'lint.html.title': 'Missing <title> inside <head>',
            'lint.html.viewport': 'Missing viewport meta tag for responsive design',
            'lint.html.alt': 'Image needs an alt attribute',
            'lint.html.dupId': 'Duplicate ID: "{id}"',
            'lint.html.unclosed': 'Unclosed <{tag}> tag',
            'lint.html.mismatch': 'Expected </{expected}> but found </{found}>',
            'lint.html.deprecated': 'Obsolete tag: <{tag}>',
            'lint.html.inlineStyle': 'Avoid inline styles; use a CSS file',
            'lint.html.heading': 'Heading jump: h{from} → h{to}',
            'lint.css.brace': 'Unclosed "{" brace',
            'lint.css.strayBrace': 'Unmatched "}" brace',
            'lint.css.semicolon': 'Possible missing ";" at end of declaration',
            'lint.css.important': '!important used; review specificity',
            'lint.js.syntax': 'Syntax error: {msg}',
            'lint.js.looseEq': 'Use === instead of ==',
            'lint.js.var': 'Prefer let/const instead of var',
            'lint.js.console': 'console.log in production code',
            'lint.js.todo': 'Pending TODO',
            'lint.js.debugger': 'Active debugger statement',
            'lint.js.jsx': 'JSX: Babel compiles in the preview; syntax not checked here',
            'fw.react.desc': 'Components with JSX. Babel compiles in the browser.',
            'fw.vue.desc': 'Global Vue: templates and reactivity with no build.',
            'fw.alpine.desc': 'x-data, x-show and x-on directives in HTML.',
            'fw.htmx.desc': 'AJAX requests with hx-get, hx-post, etc.',
            'fw.tailwind.desc': 'Tailwind utilities generated in the browser.',
            'fw.bootstrap.desc': 'Bootstrap 5 CSS and JS components.',
            'fw.jquery.desc': 'DOM selection and classic AJAX.',
            'fw.api.desc': 'Simulated /api/* routes with fetch and WDevBackend.route().',
            'fw.sqljs.desc': 'Embedded SQLite (ASM) with initSqlJs().',
            'fw.storage.desc': 'IndexedDB via localForage (enables same-origin).',
            'fw.toast.saved': 'Frameworks updated · preview reloaded',
            'fw.toast.example': 'api-test.js example created',
            'fw.amui.desc': 'AMUI base: tokens, buttons, cards, tables and forms, plus components and data.',
            'fw.amui.interactive.desc': '35 interactive elements: navbar, modal, carousel, commands and more.',
            'fw.amui.store.desc': 'Pro store, animated ads and local cart.',
            'fw.amui.lite.desc': 'Minimal free CSS, no JavaScript or dependencies.',
            'fw.amui.note': 'AMUI is amdev’s own framework, served from assets/vendor/amui. Pick the modules you need and use the actions below to start or download a single HTML file.',
            'fw.amui.starter': 'Insert AMUI starter',
            'fw.amui.deploy': 'Download single HTML',
            'fw.amui.starter.title': 'Replace starter files',
            'fw.amui.starter.confirm': 'The starter will overwrite {files}. Continue?',
            'fw.amui.starter.replace': 'Replace and open',
            'fw.amui.toast': 'AMUI starter ready · files updated',
            'fw.amui.deploy.done': 'Single HTML downloaded (wdevai-site.html)',
            'fw.amui.deploy.error': 'Could not generate the HTML. Serve the IDE over HTTP.',
            'tpl.note': 'Pick a starting point and press Apply. It replaces the project files and enables the frameworks each template needs.',
            'tpl.toast': 'Template {name} applied',
            'tpl.confirm.title': 'Apply template',
            'tpl.confirm.body': 'The {name} template will replace all current files. Continue?',
            'tpl.confirm.apply': 'Apply template',
            'tpl.amuiLanding.desc': 'Single-page landing with base and interactive AMUI.',
            'tpl.reactDashboard.desc': 'React 18 with JSX, state, metrics and tasks. Includes AMUI.',
            'tpl.reactCatalog.desc': 'React 18 with search, filter and cart. Includes AMUI.',
            'tpl.vueCatalog.desc': 'Global Vue 3 with templates, computed and events. Includes AMUI.',
            'tpl.alpinePanel.desc': 'x-data, x-for and x-show directives with no build. Includes AMUI.',
            'tpl.htmxApi.desc': 'HTMX against the local REST API with HTML responses. Includes AMUI.'
        }
    };

    var current = 'es';

    function t(key, vars) {
        var table = DICT[current] || DICT.es;
        var text = table[key] !== undefined ? table[key] : (DICT.es[key] !== undefined ? DICT.es[key] : key);
        if (vars) {
            Object.keys(vars).forEach(function (k) {
                text = String(text).split('{' + k + '}').join(String(vars[k]));
            });
        }
        return text;
    }

    function applyLanguage(lang) {
        document.documentElement.lang = lang;

        document.querySelectorAll('[data-en]').forEach(function (el) {
            var value = el.getAttribute(lang === 'en' ? 'data-en' : 'data-es');
            if (value !== null) el.innerHTML = value;
        });

        document.querySelectorAll('[data-en-ph]').forEach(function (el) {
            var value = el.getAttribute(lang === 'en' ? 'data-en-ph' : 'data-es-ph');
            if (value !== null) el.setAttribute('placeholder', value);
        });

        document.querySelectorAll('[data-en-title]').forEach(function (el) {
            var value = el.getAttribute(lang === 'en' ? 'data-en-title' : 'data-es-title');
            if (value !== null) el.setAttribute('title', value);
        });

        ['en', 'es'].forEach(function (code) {
            var btn = document.getElementById('btn-' + code);
            if (!btn) return;
            var active = code === lang;
            btn.classList.toggle('active', active);
            btn.setAttribute('aria-pressed', String(active));
        });

        current = lang;
        window.dispatchEvent(new CustomEvent('wdevai:langchange', { detail: { lang: lang } }));
    }

    function setLang(lang, save) {
        var value = lang === 'en' ? 'en' : 'es';
        applyLanguage(value);
        if (save !== false) {
            try { localStorage.setItem('wdevai-lang', value); } catch (e) { /* modo privado */ }
        }
    }

    function init() {
        var saved = 'es';
        try { saved = localStorage.getItem('wdevai-lang') || 'es'; } catch (e) { /* noop */ }
        applyLanguage(saved === 'en' ? 'en' : 'es');
    }

    function getLang() { return current; }

    window.WDevI18n = {
        init: init,
        setLang: setLang,
        getLang: getLang,
        t: t
    };
})();
