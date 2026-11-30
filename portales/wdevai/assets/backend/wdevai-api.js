/* ============================================================
   wdevAI · API REST local (sin servidor)
   Parchea fetch() para /api/* dentro de la vista previa.
   Persistencia en memoria por sesión del iframe.
   ============================================================ */
(function () {
    'use strict';

    var routes = [];
    var delay = 140;

    var store = {
        items: [
            { id: 1, title: 'Ejemplo inicial', createdAt: new Date().toISOString() }
        ]
    };

    function json(body, status) {
        return new Response(JSON.stringify(body == null ? {} : body), {
            status: status || 200,
            headers: { 'Content-Type': 'application/json; charset=utf-8' }
        });
    }

    function toResponse(output) {
        if (output && output.__wdevaiResponse) return output.__wdevaiResponse;
        if (typeof Response !== 'undefined' && output instanceof Response) return output;
        return json(output);
    }

    function compile(pattern) {
        var names = [];
        var source = pattern.replace(/:([A-Za-z_]\w*)/g, function (_, name) {
            names.push(name);
            return '([^/]+)';
        });
        return { regex: new RegExp('^' + source + '/?$'), names: names };
    }

    function route(method, pattern, handler) {
        var compiled = compile(pattern);
        routes.push({
            method: String(method || 'GET').toUpperCase(),
            pattern: pattern,
            regex: compiled.regex,
            names: compiled.names,
            handler: handler
        });
    }

    function findRoute(method, path) {
        for (var i = 0; i < routes.length; i++) {
            if (routes[i].method !== method) continue;
            var match = routes[i].regex.exec(path);
            if (!match) continue;
            var params = {};
            routes[i].names.forEach(function (name, index) {
                params[name] = decodeURIComponent(match[index + 1]);
            });
            return { route: routes[i], params: params };
        }
        return null;
    }

    function parseQuery(search) {
        var result = {};
        String(search || '').replace(/^\?/, '').split('&').forEach(function (pair) {
            if (!pair) return;
            var bits = pair.split('=');
            result[decodeURIComponent(bits[0])] = decodeURIComponent(bits.slice(1).join('='));
        });
        return result;
    }

    function parseBody(init, input) {
        var raw = init && init.body != null ? init.body : (input && input.body);
        if (raw == null) return {};
        if (typeof raw === 'string') {
            try { return JSON.parse(raw); } catch (e) {
                var headers = (init && init.headers) || (input && input.headers) || {};
                var type = String(headers['Content-Type'] || headers['content-type'] || '');
                if (type.indexOf('application/x-www-form-urlencoded') >= 0) return parseQuery(raw);
                return { raw: raw };
            }
        }
        if (raw instanceof FormData) {
            var data = {};
            raw.forEach(function (value, key) { data[key] = value; });
            return data;
        }
        return raw;
    }

    function normalizePath(input) {
        var url = typeof input === 'string' ? input : (input && input.url) || '';
        var queryIndex = url.indexOf('?');
        var path = queryIndex >= 0 ? url.slice(0, queryIndex) : url;
        var search = queryIndex >= 0 ? url.slice(queryIndex) : '';

        if (/^https?:\/\//i.test(path)) {
            path = path.replace(/^https?:\/\/[^/]+/i, '');
        }
        path = path.replace(/^\.\//, '/');
        if (path.indexOf('/api/') !== 0) {
            var at = path.indexOf('api/');
            path = at >= 0 ? '/' + path.slice(at) : '/api' + (path.charAt(0) === '/' ? path : '/' + path);
        }
        return { path: path, search: search, original: url };
    }

    function isLocalApi(input) {
        var url = typeof input === 'string' ? input : (input && input.url) || '';
        return /^(?:\.\/)?\/?api\//.test(url);
    }

    var nativeFetch = window.fetch ? window.fetch.bind(window) : null;

    window.fetch = function (input, init) {
        if (!isLocalApi(input)) {
            if (!nativeFetch) return Promise.reject(new Error('fetch no disponible'));
            return nativeFetch(input, init);
        }

        var info = normalizePath(input);
        var method = String((init && init.method) || (input && input.method) || 'GET').toUpperCase();
        var matched = findRoute(method, info.path);

        if (!matched) {
            console.warn('[wdevAI API] Ruta no encontrada:', method, info.path);
            return Promise.resolve(json({ error: 'Ruta no encontrada', path: info.path, method: method }, 404));
        }

        return new Promise(function (resolve) {
            setTimeout(function () {
                try {
                    var context = {
                        params: matched.params,
                        query: parseQuery(info.search),
                        body: parseBody(init, input),
                        store: store,
                        save: save
                    };
                    var output = matched.route.handler(context);
                    resolve(toResponse(output));
                } catch (error) {
                    resolve(json({ error: error.message || String(error) }, 500));
                }
            }, delay);
        });
    };

    /* HTMX y otros clientes usan XHR en lugar de fetch: se interceptan
       también las peticiones /api/* para que funcionen en la vista previa. */
    var NativeXHR = window.XMLHttpRequest;
    if (NativeXHR && NativeXHR.prototype) {
        var nativeOpen = NativeXHR.prototype.open;
        var nativeSend = NativeXHR.prototype.send;
        var nativeSetRequestHeader = NativeXHR.prototype.setRequestHeader;

        function localResponse(method, url, body, headers) {
            var info = normalizePath(url);
            var matched = findRoute(method, info.path);
            var response;
            if (!matched) {
                console.warn('[wdevAI API] Ruta no encontrada:', method, info.path);
                response = json({ error: 'Ruta no encontrada', path: info.path, method: method }, 404);
            } else {
                try {
                    var context = {
                        params: matched.params,
                        query: parseQuery(info.search),
                        body: parseBody({ body: body, headers: headers || {} }, null),
                        store: store,
                        save: save
                    };
                    var output = matched.route.handler(context);
                    response = toResponse(output);
                } catch (error) {
                    response = json({ error: error.message || String(error) }, 500);
                }
            }
            return response;
        }

        NativeXHR.prototype.open = function (method, url) {
            this.__wdevaiApi = isLocalApi(url)
                ? { method: String(method || 'GET').toUpperCase(), url: String(url), headers: {} }
                : null;
            return nativeOpen.apply(this, arguments);
        };

        NativeXHR.prototype.setRequestHeader = function (name, value) {
            if (this.__wdevaiApi) this.__wdevaiApi.headers[String(name).toLowerCase()] = String(value);
            return nativeSetRequestHeader.apply(this, arguments);
        };

        NativeXHR.prototype.send = function (body) {
            var pending = this.__wdevaiApi;
            if (!pending) return nativeSend.apply(this, arguments);
            var xhr = this;
            setTimeout(function () {
                var response = localResponse(pending.method, pending.url, body, pending.headers);
                response.text().then(function (text) {
                    var contentType = response.headers.get('Content-Type') || 'application/json; charset=utf-8';
                    function define(name, value) {
                        Object.defineProperty(xhr, name, { configurable: true, get: function () { return value; } });
                    }
                    define('status', response.status);
                    define('statusText', response.statusText || String(response.status));
                    define('responseText', text);
                    define('response', text);
                    define('readyState', 4);
                    xhr.getResponseHeader = function (name) {
                        return String(name).toLowerCase() === 'content-type' ? contentType : null;
                    };
                    xhr.getAllResponseHeaders = function () { return 'Content-Type: ' + contentType + '\r\n'; };
                    ['readystatechange', 'load', 'loadend'].forEach(function (type) {
                        xhr.dispatchEvent(new Event(type));
                        var handler = xhr['on' + type];
                        if (typeof handler === 'function') handler.call(xhr, new Event(type));
                    });
                });
            }, delay);
        };
    }

    function save() {
        /* El iframe corre en origen opaco: la persistencia es en memoria. */
    }

    /* ---------- Rutas iniciales ---------- */
    route('GET', '/api/health', function () {
        return { ok: true, service: 'wdevAI local API', time: new Date().toISOString() };
    });

    route('GET', '/api/items', function (ctx) {
        var items = store.items.slice();
        var search = String(ctx.query.q || '').toLowerCase();
        if (search) {
            items = items.filter(function (item) {
                return String(item.title || '').toLowerCase().indexOf(search) >= 0;
            });
        }
        return items;
    });

    route('GET', '/api/items/:id', function (ctx) {
        var item = store.items.filter(function (entry) { return String(entry.id) === ctx.params.id; })[0];
        return item ? item : { __wdevaiResponse: json({ error: 'No encontrado' }, 404) };
    });

    route('POST', '/api/items', function (ctx) {
        var item = {
            id: Date.now(),
            title: ctx.body.title || 'Sin título',
            createdAt: new Date().toISOString()
        };
        store.items.push(item);
        return item;
    });

    route('PUT', '/api/items/:id', function (ctx) {
        var item = store.items.filter(function (entry) { return String(entry.id) === ctx.params.id; })[0];
        if (!item) return { __wdevaiResponse: json({ error: 'No encontrado' }, 404) };
        if (ctx.body.title != null) item.title = ctx.body.title;
        item.updatedAt = new Date().toISOString();
        return item;
    });

    route('DELETE', '/api/items/:id', function (ctx) {
        var before = store.items.length;
        store.items = store.items.filter(function (entry) { return String(entry.id) !== ctx.params.id; });
        return { deleted: before > store.items.length, id: ctx.params.id };
    });

    /* ---------- API pública para el usuario ---------- */
    window.WDevBackend = {
        route: route,
        json: json,
        html: function (body, statusCode) {
            return new Response(String(body == null ? '' : body), {
                status: statusCode || 200,
                headers: { 'Content-Type': 'text/html; charset=utf-8' }
            });
        },
        status: function (code, body) { return { __wdevaiResponse: json(body, code) }; },
        getStore: function () { return store; },
        reset: function () { store.items = [{ id: 1, title: 'Ejemplo inicial', createdAt: new Date().toISOString() }]; },
        setDelay: function (ms) { delay = Math.max(0, Number(ms) || 0); },
        routes: function () { return routes.map(function (item) { return item.method + ' ' + item.pattern; }); },
        initSql: function () {
            if (typeof window.initSqlJs !== 'function') {
                return Promise.reject(new Error('Activa SQLite (sql.js) en Frameworks para usar initSql().'));
            }
            return window.initSqlJs();
        }
    };

    console.log('[wdevAI API] lista · fetch + XHR · GET /api/health · GET/POST /api/items · WDevBackend.route()');
})();
