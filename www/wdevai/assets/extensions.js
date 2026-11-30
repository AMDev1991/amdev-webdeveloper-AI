/* ============================================================
   wdevAI · extensiones nativas propias
   Autocompletado + verificación (lint) + ayudas de depuración.
   No depende de servidores ni de servicios externos.
   ============================================================ */
(function () {
    'use strict';

    var I18n = window.WDevI18n;
    var W = window.WDevAI;
    var CM = window.CodeMirror;
    var cm = null;

    var issues = [];
    var runtimeIssues = [];
    var lintTimer = null;
    var el = {};

    function t(key, vars) { return I18n.t(key, vars); }

    function lineAt(text, index) { return text.slice(0, index).split('\n').length; }
    function colAt(text, index) {
        var lines = text.slice(0, index).split('\n');
        return lines[lines.length - 1].length + 1;
    }

    function issue(text, index, severity, message) {
        return {
            line: lineAt(text, index),
            ch: colAt(text, index),
            severity: severity,
            message: message
        };
    }

    /* ---------- VERIFICADOR HTML ---------- */
    function lintHtml(text) {
        var found = [];
        var voidTags = { area: 1, base: 1, br: 1, col: 1, embed: 1, hr: 1, img: 1, input: 1, link: 1, meta: 1, param: 1, source: 1, track: 1, wbr: 1 };
        var deprecatedTags = { center: 1, font: 1, marquee: 1, big: 1, strike: 1, tt: 1 };
        var stack = [];
        var ids = {};
        var token = /<\s*(\/?)([a-zA-Z][\w-]*)\b([^>]*)>/g;
        var match;

        while ((match = token.exec(text)) !== null) {
            var closing = match[1] === '/';
            var tag = match[2].toLowerCase();
            var attrs = match[3] || '';
            var index = match.index;

            if (closing) {
                var top = stack[stack.length - 1];
                if (top && top.tag === tag) {
                    stack.pop();
                } else {
                    var foundIndex = -1;
                    for (var i = stack.length - 1; i >= 0; i--) {
                        if (stack[i].tag === tag) { foundIndex = i; break; }
                    }
                    if (foundIndex >= 0) {
                        stack.length = foundIndex;
                    } else if (top) {
                        found.push(issue(text, index, 'error', t('lint.html.mismatch', { expected: top.tag, found: tag })));
                    } else {
                        found.push(issue(text, index, 'warning', t('lint.html.unclosed', { tag: tag })));
                    }
                }
                continue;
            }

            if (!voidTags[tag] && !/\/\s*>$/.test(match[0])) stack.push({ tag: tag, index: index });
            if (deprecatedTags[tag]) found.push(issue(text, index, 'warning', t('lint.html.deprecated', { tag: tag })));
            if (/\sstyle\s*=/i.test(attrs)) found.push(issue(text, index, 'info', t('lint.html.inlineStyle')));
            if (tag === 'img' && !/\balt\s*=/i.test(attrs)) found.push(issue(text, index, 'warning', t('lint.html.alt')));

            var idMatch = /\bid\s*=\s*["']([^"']+)["']/i.exec(attrs);
            if (idMatch) {
                if (ids[idMatch[1]]) found.push(issue(text, index, 'error', t('lint.html.dupId', { id: idMatch[1] })));
                else ids[idMatch[1]] = index;
            }
        }

        stack.forEach(function (open) {
            found.push(issue(text, open.index, 'warning', t('lint.html.unclosed', { tag: open.tag })));
        });

        if (!/<html\b[^>]*\blang\s*=/i.test(text)) found.push(issue(text, 0, 'warning', t('lint.html.lang')));
        if (!/<title\b/i.test(text)) found.push(issue(text, 0, 'warning', t('lint.html.title')));
        if (!/<meta\b[^>]*\bname\s*=\s*["']viewport["']/i.test(text)) found.push(issue(text, 0, 'warning', t('lint.html.viewport')));

        var heading = /<h([1-6])\b/gi;
        var hmatch;
        var previous = 0;
        while ((hmatch = heading.exec(text)) !== null) {
            var level = Number(hmatch[1]);
            if (previous && level > previous + 1) {
                found.push(issue(text, hmatch.index, 'warning', t('lint.html.heading', { from: previous, to: level })));
            }
            previous = level;
        }
        return found;
    }

    /* ---------- VERIFICADOR CSS ---------- */
    function lintCss(text) {
        var found = [];
        var braces = [];
        var inComment = false;
        var inString = null;

        for (var i = 0; i < text.length; i++) {
            var char = text.charAt(i);
            var next = text.charAt(i + 1);

            if (inComment) {
                if (char === '*' && next === '/') { inComment = false; i++; }
                continue;
            }
            if (inString) {
                if (char === inString && text.charAt(i - 1) !== '\\') inString = null;
                continue;
            }
            if (char === '/' && next === '*') { inComment = true; i++; continue; }
            if (char === '"' || char === "'") { inString = char; continue; }
            if (char === '{') braces.push(i);
            if (char === '}') {
                if (braces.length) braces.pop();
                else found.push(issue(text, i, 'error', t('lint.css.strayBrace')));
            }
        }
        braces.forEach(function (index) {
            found.push(issue(text, index, 'error', t('lint.css.brace')));
        });

        text.split('\n').forEach(function (line, index) {
            if (/^\s*(\/\*|\*|\/\/)/.test(line)) return;
            if (/^[A-Za-z-]+\s*:\s*[^;{}]+$/.test(line.trim())) {
                var offset = text.split('\n').slice(0, index).join('\n').length + (index ? 1 : 0);
                found.push(issue(text, offset + line.length, 'warning', t('lint.css.semicolon')));
            }
            if (/!important\b/.test(line)) {
                var at = text.indexOf(line, text.split('\n').slice(0, index).join('\n').length + (index ? 1 : 0));
                found.push(issue(text, at < 0 ? 0 : at, 'info', t('lint.css.important')));
            }
        });
        return found;
    }

    /* ---------- VERIFICADOR JAVASCRIPT ---------- */
    function lintJs(text) {
        var found = [];
        var jsx = !!(W && W.isJsx && W.isJsx());
        if (jsx) {
            found.push(issue(text, 0, 'info', t('lint.js.jsx')));
        } else if (text.trim()) {
            try {
                /* Comprobación real de sintaxis con el motor del navegador */
                new Function(text);
            } catch (error) {
                var position = /\((\d+):(\d+)\)/.exec(error.message);
                var line = position ? Number(position[1]) : 1;
                var column = position ? Number(position[2]) : 1;
                var index = 0;
                if (line > 1) {
                    var lines = text.split('\n');
                    index = lines.slice(0, line - 1).join('\n').length + 1 + Math.max(0, column - 1);
                } else {
                    index = Math.max(0, column - 1);
                }
                found.push(issue(text, index, 'error', t('lint.js.syntax', { msg: error.message })));
            }
        }

        text.split('\n').forEach(function (line, index) {
            var trimmed = line.trim();
            if (!trimmed || /^(\/\/|\*|\/\*)/.test(trimmed)) return;
            var offset = text.split('\n').slice(0, index).join('\n').length + (index ? 1 : 0);

            if (/(^|[^=!<>])==(?!=)/.test(line) && !/===|!==|=>/.test(line)) {
                found.push(issue(text, offset + Math.max(0, line.indexOf('=')), 'warning', t('lint.js.looseEq')));
            }
            if (/\bvar\s+/.test(line)) found.push(issue(text, offset, 'info', t('lint.js.var')));
            if (/\bconsole\.log\s*\(/.test(line)) found.push(issue(text, offset + Math.max(0, line.indexOf('console.log')), 'info', t('lint.js.console')));
            if (/\bTODO\b/.test(line)) found.push(issue(text, offset + Math.max(0, line.indexOf('TODO')), 'info', t('lint.js.todo')));
            if (/\bdebugger\b/.test(line)) found.push(issue(text, offset + Math.max(0, line.indexOf('debugger')), 'info', t('lint.js.debugger')));
        });
        return found;
    }

    function analyze(text, mode) {
        if (mode === 'htmlmixed') return lintHtml(text);
        if (mode === 'css') return lintCss(text);
        if (mode === 'javascript') return lintJs(text);
        return [];
    }

    function toCodeMirrorIssues(found) {
        return found.map(function (item) {
            return {
                from: CM.Pos(Math.max(0, item.line - 1), Math.max(0, item.ch - 1)),
                to: CM.Pos(Math.max(0, item.line - 1), Math.max(0, item.ch + 8)),
                severity: item.severity,
                message: item.message
            };
        });
    }

    /* ---------- AUTOCOMPLETADO CON SÍMBOLOS DEL PROYECTO ---------- */
    function collectSymbols() {
        var classes = {};
        var ids = {};
        var vars = {};
        var cssVars = {};
        var files = W && W.getFiles ? W.getFiles() : [];

        files.forEach(function (file) {
            var text = file.content || '';
            if (/\.css$/i.test(file.name)) {
                var classPattern = /\.([A-Za-z_][\w-]*)/g;
                var classMatch;
                while ((classMatch = classPattern.exec(text)) !== null) classes[classMatch[1]] = 1;
                var varPattern = /--([\w-]+)/g;
                var varMatch;
                while ((varMatch = varPattern.exec(text)) !== null) cssVars[varMatch[1]] = 1;
            }
            if (/\.html?$/i.test(file.name)) {
                var idPattern = /\bid\s*=\s*["']([^"']+)["']/gi;
                var idMatch;
                while ((idMatch = idPattern.exec(text)) !== null) ids[idMatch[1]] = 1;
            }
            if (/\.(js|mjs|jsx|tsx)$/i.test(file.name)) {
                var fnPattern = /\bfunction\s+([A-Za-z_$][\w$]*)/g;
                var fnMatch;
                while ((fnMatch = fnPattern.exec(text)) !== null) vars[fnMatch[1]] = 1;
                var declPattern = /\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)/g;
                var declMatch;
                while ((declMatch = declPattern.exec(text)) !== null) vars[declMatch[1]] = 1;
            }
        });

        return {
            classes: Object.keys(classes),
            ids: Object.keys(ids),
            vars: Object.keys(vars),
            cssVars: Object.keys(cssVars).map(function (name) { return '--' + name; })
        };
    }

    function mergeHints(base, editor, extras) {
        var cursor = editor.getCursor();
        var token = editor.getTokenAt(cursor);
        var from = base && base.from ? base.from : CM.Pos(cursor.line, token.start);
        var to = base && base.to ? base.to : CM.Pos(cursor.line, token.end);
        var list = base && base.list ? base.list.slice() : [];

        extras.forEach(function (text) {
            list.push({ text: text, displayText: text, className: 'wdevai-hint' });
        });
        return { list: list, from: from, to: to };
    }

    function registerHints() {
        CM.commands.autocomplete = function (editor) {
            editor.showHint({ completeSingle: false });
        };

        /* htmlmixed delega en xml en la posición 0: registramos ambos. */
        ['htmlmixed', 'xml'].forEach(function (mode) {
            CM.registerHelper('hint', mode, function (editor) {
                var symbols = collectSymbols();
                var base = CM.htmlHint ? CM.htmlHint(editor) : null;
                var extras = symbols.classes.concat(symbols.ids);
                return mergeHints(base, editor, extras);
            });
        });

        CM.registerHelper('hint', 'css', function (editor) {
            var symbols = collectSymbols();
            var base = CM.cssHint ? CM.cssHint(editor) : null;
            return mergeHints(base, editor, symbols.classes.concat(symbols.cssVars));
        });

        CM.registerHelper('hint', 'javascript', function (editor) {
            var symbols = collectSymbols();
            var base = CM.javascriptHint ? CM.javascriptHint(editor) : null;
            return mergeHints(base, editor, symbols.vars.concat(['wdevAI', 'console.log', 'fetch']));
        });

        ['htmlmixed', 'xml', 'css', 'javascript'].forEach(function (mode) {
            CM.registerHelper('lint', mode, function (text) {
                /* CodeMirror pregunta por el modo interior (xml) en HTML:
                   usamos siempre el modo real del archivo activo. */
                return toCodeMirrorIssues(analyze(text, W.getMode ? W.getMode() : mode));
            });
        });
    }

    /* ---------- PANEL DE INCIDENCIAS ---------- */
    function allIssues() { return issues.concat(runtimeIssues); }

    function resultLabel() {
        var count = allIssues().length;
        if (!count) return t('ext.problems.none');
        if (count === 1) return t('ext.problems.one');
        return t('ext.problems.many', { n: count });
    }

    function renderProblems() {
        if (!el.problemsLines) return;
        var all = allIssues();
        var errors = all.filter(function (item) { return item.severity === 'error'; }).length;

        el.problemsLines.innerHTML = all.map(function (item) {
            return '<button type="button" class="problems-line is-' + item.severity + '" data-line="' + item.line + '" data-ch="' + item.ch + '" title="' + t('ext.jump', { line: item.line }).replace(/"/g, '&quot;') + '">' +
                '<span class="problems-severity">' + t('ext.severity.' + item.severity) + '</span>' +
                '<span class="problems-loc">' + item.line + ':' + item.ch + '</span>' +
                '<span class="problems-msg">' + W.escapeHtml(item.message) + '</span></button>';
        }).join('');

        el.problemsPlaceholder.hidden = all.length > 0;
        el.problemsCount.textContent = all.length;
        el.problemsCount.hidden = all.length === 0;
        el.statusProblems.textContent = all.length ? resultLabel() : '0 · OK';
        el.statusProblems.classList.toggle('has-issues', all.length > 0 && errors === 0);
        el.statusProblems.classList.toggle('has-errors', errors > 0);
    }

    function runLint() {
        clearTimeout(lintTimer);
        if (!cm || !W) return;
        var text = cm.getValue();
        var mode = W.getMode ? W.getMode() : 'text/plain';
        issues = analyze(text, mode);
        renderProblems();
        if (typeof cm.performLint === 'function') cm.performLint();
    }

    function scheduleLint(immediate) {
        clearTimeout(lintTimer);
        lintTimer = setTimeout(runLint, immediate ? 0 : 400);
    }

    function clearProblems() {
        issues = [];
        runtimeIssues = [];
        renderProblems();
        if (cm && typeof cm.performLint === 'function') cm.performLint();
    }

    /* Los errores de ejecución del iframe se añaden como incidencias en vivo. */
    function bindRuntimeDebug() {
        window.addEventListener('wdevai:run', function () {
            runtimeIssues = [];
            renderProblems();
        });

        window.addEventListener('message', function (event) {
            var data = event.data;
            if (!data || data.source !== 'wdevai-preview' || data.kind !== 'error') return;
            var text = String(data.text || 'Error de ejecución');
            var location = /\((\d+):(\d+)\)/.exec(text);
            runtimeIssues.push({
                line: location ? Number(location[1]) : 1,
                ch: location ? Number(location[2]) : 1,
                severity: 'error',
                message: text.split('\n')[0]
            });
            renderProblems();
        });
    }

    function verify() {
        runLint();
        if (W.setDock) W.setDock('problems');
        W.toast(t('ext.toast.verified', { result: resultLabel() }));
    }

    function addBreakpoint() {
        if (!cm) return;
        cm.replaceRange('debugger;\n', cm.getCursor());
        cm.focus();
        W.toast(t('ext.toast.breakpoint'));
        if (W.setDock) W.setDock('console');
    }

    /* ---------- INICIO ---------- */
    function bindUi() {
        el.problemsLines = document.getElementById('problems-lines');
        el.problemsPlaceholder = document.getElementById('problems-placeholder');
        el.problemsCount = document.getElementById('problems-count');
        el.statusProblems = document.getElementById('status-problems');

        if (el.problemsLines) {
            el.problemsLines.addEventListener('click', function (event) {
                var line = event.target.closest('[data-line]');
                if (!line) return;
                W.jumpToLine(Number(line.getAttribute('data-line')), Number(line.getAttribute('data-ch')));
            });
        }

        var verifyBtn = document.getElementById('verify-btn');
        var debugBtn = document.getElementById('debug-btn');
        var hintBtn = document.getElementById('hint-btn');
        if (verifyBtn) verifyBtn.addEventListener('click', verify);
        if (debugBtn) debugBtn.addEventListener('click', addBreakpoint);
        if (hintBtn) hintBtn.addEventListener('click', function () {
            cm.focus();
            CM.commands.autocomplete(cm);
        });

        window.addEventListener('wdevai:clearproblems', clearProblems);
        window.addEventListener('wdevai:filechange', function () { scheduleLint(true); });
        window.addEventListener('wdevai:langchange', function () { scheduleLint(true); });

        document.addEventListener('keydown', function (event) {
            if (event.key === 'F9' && cm) {
                event.preventDefault();
                addBreakpoint();
                return;
            }
            if ((event.ctrlKey || event.metaKey) && event.shiftKey && event.key.toLowerCase() === 'v') {
                event.preventDefault();
                verify();
            }
        });
    }

    function init() {
        W = window.WDevAI;
        I18n = window.WDevI18n;
        if (!CM || !W) return;
        el = el || {};
        bindUi();
        bindRuntimeDebug();
        registerHints();

        cm = W.getEditor ? W.getEditor() : null;
        if (!cm) return;

        var gutters = (cm.getOption('gutters') || []).slice();
        if (gutters.indexOf('CodeMirror-lint-markers') < 0) gutters.push('CodeMirror-lint-markers');
        cm.setOption('gutters', gutters);
        cm.setOption('lint', { delay: 500, highlightLines: true });
        cm.setOption('hintOptions', { completeSingle: false });
        cm.on('change', function () { scheduleLint(false); });
        scheduleLint(true);
    }

    window.WDevExt = {
        analyze: analyze,
        lintHtml: lintHtml,
        lintCss: lintCss,
        lintJs: lintJs,
        runLint: runLint,
        verify: verify,
        addBreakpoint: addBreakpoint
    };

    if (window.WDevAI && window.WDevAI.getEditor) init();
    else window.addEventListener('wdevai:ready', init);
})();
