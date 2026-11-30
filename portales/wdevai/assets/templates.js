/* ============================================================
   wdevAI · plantillas de proyecto listas para editar
   Reemplazan el proyecto virtual y activan sus frameworks.
   ============================================================ */
(function () {
    'use strict';

    var I18n = window.WDevI18n;
    var W = window.WDevAI;
    var F = window.WDevFrameworks;
    var initialized = false;

    var AMUI_LANDING_HTML = [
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

    function amuiLandingFiles() {
        if (F && F.getStarterFiles) return F.getStarterFiles();
        return [
            { name: 'index.html', content: AMUI_LANDING_HTML },
            { name: 'styles.css', content: '/* Ajustes propios encima de AMUI */\n.contact-form { max-width: 36rem; }' },
            { name: 'app.js', content: "document.getElementById('year').textContent = new Date().getFullYear();" }
        ];
    }

    var CATALOG = [
        {
            id: 'amui-landing', label: 'AMUI · Landing', badge: 'HTML',
            descKey: 'tpl.amuiLanding.desc', requires: ['amui', 'amui-interactive'],
            files: amuiLandingFiles
        },
        {
            id: 'react-dashboard', label: 'React · Dashboard', badge: 'React',
            descKey: 'tpl.reactDashboard.desc', requires: ['react', 'amui', 'amui-interactive'],
            files: function () { return [
                { name: 'index.html', content: [
                    '<!doctype html>',
                    '<html lang="es">',
                    '<head>',
                    '  <meta charset="utf-8">',
                    '  <meta name="viewport" content="width=device-width, initial-scale=1">',
                    '  <meta name="description" content="Dashboard con React y AMUI">',
                    '  <title>Dashboard · wdevAI</title>',
                    '</head>',
                    '<body>',
                    '  <div id="root"></div>',
                    '</body>',
                    '</html>'
                ].join('\n') },
                { name: 'styles.css', content: [
                    '/* Ajustes propios encima de AMUI */',
                    '.dashboard { padding-top: 2rem; padding-bottom: 3rem; }',
                    '.metric-value { font-size: 2rem; line-height: 1; font-weight: 900; }',
                    '.metric-card { display: flex; flex-direction: column; gap: .35rem; }',
                    '.task-row { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: .55rem 0; border-bottom: 1px solid var(--am-border); }',
                    '.task-row.done span { text-decoration: line-through; opacity: .55; }'
                ].join('\n') },
                { name: 'app.jsx', content: [
                    '/* Dashboard React + AMUI · editado en wdevAI */',
                    'const { useState } = React;',
                    '',
                    'const METRICS = [',
                    "  { label: 'Ventas', value: '24,8k', delta: '+12%' },",
                    "  { label: 'Usuarios', value: '1.240', delta: '+8%' },",
                    "  { label: 'Conversión', value: '3,6%', delta: '+1,2%' }",
                    '];',
                    '',
                    'const INITIAL_TASKS = [',
                    "  { id: 1, text: 'Revisar el diseño', done: false },",
                    "  { id: 2, text: 'Preparar la publicación', done: false }",
                    '];',
                    '',
                    'function MetricCard(props) {',
                    '  return (',
                    '    <article className="card metric-card">',
                    '      <div className="card-body">',
                    '        <span className="card-text">{props.label}</span>',
                    '        <strong className="metric-value">{props.value}</strong>',
                    '        <span className="badge badge-accent">{props.delta}</span>',
                    '      </div>',
                    '    </article>',
                    '  );',
                    '}',
                    '',
                    'function TaskList() {',
                    '  const [tasks, setTasks] = useState(INITIAL_TASKS);',
                    "  const [text, setText] = useState('');",
                    '',
                    '  function add(event) {',
                    '    event.preventDefault();',
                    '    const value = text.trim();',
                    '    if (!value) return;',
                    '    setTasks(tasks.concat([{ id: Date.now(), text: value, done: false }]));',
                    "    setText('');",
                    '  }',
                    '',
                    '  function toggle(id) {',
                    '    setTasks(tasks.map(function (task) {',
                    '      return task.id === id ? Object.assign({}, task, { done: !task.done }) : task;',
                    '    }));',
                    '  }',
                    '',
                    '  return (',
                    '    <div className="card">',
                    '      <div className="card-body">',
                    '        <h3 className="card-title">Tareas de la semana</h3>',
                    '        <form className="cluster" onSubmit={add}>',
                    '          <input className="input" value={text} onChange={function (e) { setText(e.target.value); }} placeholder="Nueva tarea" aria-label="Nueva tarea" />',
                    '          <button className="btn btn-primary" type="submit">Añadir</button>',
                    '        </form>',
                    '        <div>',
                    '          {tasks.map(function (task) {',
                    '            return (',
                    "              <div className={'task-row' + (task.done ? ' done' : '')} key={task.id}>",
                    '                <span>{task.text}</span>',
                    '                <button className="btn btn-ghost btn-sm" type="button" onClick={function () { toggle(task.id); }}>',
                    "                  {task.done ? 'Reabrir' : 'Completar'}",
                    '                </button>',
                    '              </div>',
                    '            );',
                    '          })}',
                    '        </div>',
                    '      </div>',
                    '    </div>',
                    '  );',
                    '}',
                    '',
                    'function App() {',
                    "  const [theme, setTheme] = useState('dark');",
                    '  function toggleTheme() {',
                    "    const next = theme === 'dark' ? 'light' : 'dark';",
                    '    document.documentElement.dataset.theme = next;',
                    '    setTheme(next);',
                    '  }',
                    '  return (',
                    '    <div className="container dashboard">',
                    '      <header className="site-header">',
                    '        <div className="header-inner">',
                    '          <a className="brand" href="#inicio">wdev<span>AI</span></a>',
                    '          <button className="btn btn-outline btn-sm" type="button" onClick={toggleTheme}>',
                    "            Tema {theme === 'dark' ? 'claro' : 'oscuro'}",
                    '          </button>',
                    '        </div>',
                    '      </header>',
                    '      <section className="hero" id="inicio">',
                    '        <div className="stack">',
                    '          <span className="badge badge-accent badge-dot">React + AMUI</span>',
                    '          <h1>Panel de <span>control</span></h1>',
                    '          <p className="hero-lead">Plantilla lista para editar. Los datos viven en el estado de React.</p>',
                    '        </div>',
                    '      </section>',
                    '      <section className="section">',
                    '        <div className="grid grid-3">',
                    '          {METRICS.map(function (item) { return <MetricCard key={item.label} {...item} />; })}',
                    '        </div>',
                    '      </section>',
                    '      <section className="section"><TaskList /></section>',
                    '    </div>',
                    '  );',
                    '}',
                    '',
                    "ReactDOM.createRoot(document.getElementById('root')).render(<App />);"
                ].join('\n') }
            ];
        }
        },
        {
            id: 'react-catalog', label: 'React · Catálogo', badge: 'React',
            descKey: 'tpl.reactCatalog.desc', requires: ['react', 'amui'],
            files: function () { return [
                { name: 'index.html', content: [
                    '<!doctype html>',
                    '<html lang="es">',
                    '<head>',
                    '  <meta charset="utf-8">',
                    '  <meta name="viewport" content="width=device-width, initial-scale=1">',
                    '  <meta name="description" content="Catálogo con React y AMUI">',
                    '  <title>Catálogo · wdevAI</title>',
                    '</head>',
                    '<body><div id="root"></div></body>',
                    '</html>'
                ].join('\n') },
                { name: 'styles.css', content: [
                    '/* Ajustes propios encima de AMUI */',
                    '.catalog { padding-top: 2rem; }',
                    '.price { font-size: 1.4rem; font-weight: 900; }',
                    '.search-bar { max-width: 24rem; margin-bottom: 1rem; }'
                ].join('\n') },
                { name: 'app.jsx', content: [
                    '/* Catálogo React + AMUI */',
                    'const { useMemo, useState } = React;',
                    '',
                    'const PRODUCTS = [',
                    "  { id: 1, name: 'Starter', price: '3 USD', tag: 'Esencial' },",
                    "  { id: 2, name: 'Studio', price: '10 USD', tag: 'Popular' },",
                    "  { id: 3, name: 'Enterprise', price: '25 USD', tag: 'Completo' },",
                    "  { id: 4, name: 'Soporte', price: 'A medida', tag: 'Extra' }",
                    '];',
                    '',
                    'function ProductCard(props) {',
                    '  return (',
                    '    <article className="card">',
                    '      <div className="card-body">',
                    '        <span className="badge badge-accent">{props.product.tag}</span>',
                    '        <h3 className="card-title">{props.product.name}</h3>',
                    '        <p className="price">{props.product.price}</p>',
                    '      </div>',
                    '      <div className="card-footer">',
                    '        <button className="btn btn-primary btn-sm" type="button" onClick={props.onAdd}>Añadir</button>',
                    '      </div>',
                    '    </article>',
                    '  );',
                    '}',
                    '',
                    'function App() {',
                    "  const [query, setQuery] = useState('');",
                    '  const [cart, setCart] = useState(0);',
                    '  const results = useMemo(function () {',
                    '    const q = query.toLowerCase().trim();',
                    '    return PRODUCTS.filter(function (item) { return item.name.toLowerCase().indexOf(q) >= 0; });',
                    '  }, [query]);',
                    '',
                    '  return (',
                    '    <main className="container catalog">',
                    '      <span className="badge badge-accent badge-dot">React + AMUI</span>',
                    '      <h1>Catálogo <span>reactivo</span></h1>',
                    '      <p className="hero-lead">Busca, filtra y añade al carrito con estado de React.</p>',
                    '      <div className="cluster">',
                    '        <input className="input search-bar" value={query} onChange={function (e) { setQuery(e.target.value); }} placeholder="Buscar producto" aria-label="Buscar producto" />',
                    '        <span className="badge">Carrito: {cart}</span>',
                    '      </div>',
                    '      <div className="grid grid-3">',
                    '        {results.map(function (item) {',
                    '          return <ProductCard key={item.id} product={item} onAdd={function () { setCart(cart + 1); }} />;',
                    '        })}',
                    '      </div>',
                    '    </main>',
                    '  );',
                    '}',
                    '',
                    "ReactDOM.createRoot(document.getElementById('root')).render(<App />);"
                ].join('\n') }
            ];
        }
        },
        {
            id: 'vue-catalog', label: 'Vue 3 · Catálogo', badge: 'Vue',
            descKey: 'tpl.vueCatalog.desc', requires: ['vue', 'amui'],
            files: function () { return [
                { name: 'index.html', content: [
                    '<!doctype html>',
                    '<html lang="es">',
                    '<head>',
                    '  <meta charset="utf-8">',
                    '  <meta name="viewport" content="width=device-width, initial-scale=1">',
                    '  <title>Catálogo Vue · wdevAI</title>',
                    '</head>',
                    '<body>',
                    '  <div id="app" v-cloak>',
                    '    <main class="container section">',
                    '      <span class="badge badge-accent badge-dot">Vue 3 + AMUI</span>',
                    '      <h1>Catálogo <span>reactivo</span></h1>',
                    '      <div class="cluster">',
                    '        <input class="input" v-model="query" placeholder="Buscar producto" aria-label="Buscar producto">',
                    '        <span class="badge">Carrito: {{ cart }}</span>',
                    '      </div>',
                    '      <div class="grid grid-3">',
                    '        <article class="card" v-for="item in filtered" :key="item.id">',
                    '          <div class="card-body">',
                    '            <h3 class="card-title">{{ item.name }}</h3>',
                    '            <p class="card-text">{{ item.price }}</p>',
                    '          </div>',
                    '          <div class="card-footer"><button class="btn btn-primary btn-sm" type="button" @click="add">Añadir</button></div>',
                    '        </article>',
                    '      </div>',
                    '    </main>',
                    '  </div>',
                    '</body>',
                    '</html>'
                ].join('\n') },
                { name: 'styles.css', content: [
                    '/* Ajustes propios encima de AMUI */',
                    '[v-cloak] { display: none; }',
                    '.section { padding-top: 2rem; }'
                ].join('\n') },
                { name: 'app.js', content: [
                    '/* Catálogo Vue 3 + AMUI */',
                    'Vue.createApp({',
                    '  data: function () {',
                    '    return {',
                    "      query: '',",
                    '      cart: 0,',
                    '      products: [',
                    "        { id: 1, name: 'Starter', price: '3 USD' },",
                    "        { id: 2, name: 'Studio', price: '10 USD' },",
                    "        { id: 3, name: 'Enterprise', price: '25 USD' }",
                    '      ]',
                    '    };',
                    '  },',
                    '  computed: {',
                    '    filtered: function () {',
                    '      const q = this.query.toLowerCase().trim();',
                    '      return this.products.filter(function (item) {',
                    '        return item.name.toLowerCase().indexOf(q) >= 0;',
                    '      });',
                    '    }',
                    '  },',
                    '  methods: {',
                    '    add: function () { this.cart += 1; }',
                    '  }',
                    "}).mount('#app');"
                ].join('\n') }
            ];
        }
        },
        {
            id: 'alpine-panel', label: 'Alpine · Panel UI', badge: 'Alpine',
            descKey: 'tpl.alpinePanel.desc', requires: ['alpine', 'amui', 'amui-interactive'],
            files: function () { return [
                { name: 'index.html', content: [
                    '<!doctype html>',
                    '<html lang="es">',
                    '<head>',
                    '  <meta charset="utf-8">',
                    '  <meta name="viewport" content="width=device-width, initial-scale=1">',
                    '  <title>Panel Alpine · wdevAI</title>',
                    '</head>',
                    '<body>',
                    '  <main class="container section" x-data="{ open: true, items: [\u0027Diseño\u0027, \u0027Código\u0027, \u0027Publicación\u0027], next: \u0027\u0027, theme: \u0027dark\u0027 }">',
                    '    <span class="badge badge-accent badge-dot">Alpine + AMUI</span>',
                    '    <h1>Panel <span>interactivo</span></h1>',
                    '    <div class="cluster">',
                    '      <button class="btn btn-primary" type="button" @click="open = !open" x-text="open ? \u0027Ocultar pasos\u0027 : \u0027Mostrar pasos\u0027"></button>',
                    '      <button class="btn btn-outline" type="button" @click="theme = theme === \u0027dark\u0027 ? \u0027light\u0027 : \u0027dark\u0027; document.documentElement.dataset.theme = theme">Cambiar tema</button>',
                    '    </div>',
                    '    <section class="card" x-show="open" x-transition style="margin-top:1rem">',
                    '      <div class="card-body">',
                    '        <h2 class="card-title">Pasos del proyecto</h2>',
                    '        <ol class="stack">',
                    '          <template x-for="(item, i) in items" :key="i">',
                    '            <li x-text="item"></li>',
                    '          </template>',
                    '        </ol>',
                    '        <form class="cluster" @submit.prevent="if (next.trim()) { items.push(next.trim()); next = \u0027\u0027; }">',
                    '          <input class="input" x-model="next" placeholder="Nuevo paso" aria-label="Nuevo paso">',
                    '          <button class="btn btn-primary" type="submit">Añadir</button>',
                    '        </form>',
                    '      </div>',
                    '    </section>',
                    '  </main>',
                    '</body>',
                    '</html>'
                ].join('\n') },
                { name: 'styles.css', content: '/* Ajustes propios encima de AMUI */\n.section { padding-top: 2rem; }' },
                { name: 'app.js', content: "// Alpine se inicia solo; aquí puedes añadir lógica propia.\nconsole.info('Panel Alpine listo · edita index.html para cambiar las directivas x-');" }
            ];
        }
        },
        {
            id: 'htmx-api', label: 'HTMX · API local', badge: 'HTMX',
            descKey: 'tpl.htmxApi.desc', requires: ['htmx', 'api', 'amui'],
            files: function () { return [
                { name: 'index.html', content: [
                    '<!doctype html>',
                    '<html lang="es">',
                    '<head>',
                    '  <meta charset="utf-8">',
                    '  <meta name="viewport" content="width=device-width, initial-scale=1">',
                    '  <title>HTMX + API · wdevAI</title>',
                    '</head>',
                    '<body>',
                    '  <main class="container section">',
                    '    <span class="badge badge-accent badge-dot">HTMX + API local</span>',
                    '    <h1>Items con <span>HTMX</span></h1>',
                    '    <p class="hero-lead">Las peticiones /api/* se responden dentro del navegador.</p>',
                    '    <form class="card" hx-post="/api/ui/items" hx-target="#result" hx-swap="innerHTML">',
                    '      <div class="card-body cluster">',
                    '        <input class="input" name="title" placeholder="Título del item" required>',
                    '        <button class="btn btn-primary" type="submit">Crear</button>',
                    '      </div>',
                    '    </form>',
                    '    <div id="result" aria-live="polite"></div>',
                    '    <div class="cluster" style="margin-top:1rem">',
                    '      <button class="btn btn-outline" type="button" hx-get="/api/ui/items" hx-target="#list" hx-swap="innerHTML">Actualizar lista</button>',
                    '    </div>',
                    '    <div id="list" hx-get="/api/ui/items" hx-trigger="load" hx-swap="innerHTML"></div>',
                    '  </main>',
                    '</body>',
                    '</html>'
                ].join('\n') },
                { name: 'styles.css', content: '/* Ajustes propios encima de AMUI */\n.section { padding-top: 2rem; }\n#list { margin-top: 1rem; }' },
                { name: 'app.js', content: [
                    '/* Rutas HTML para HTMX sobre la API local de wdevAI */',
                    'function esc(value) {',
                    "  return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');",
                    '}',
                    '',
                    "WDevBackend.route('GET', '/api/ui/items', function (ctx) {",
                    '  var rows = ctx.store.items.map(function (item) {',
                    "    return '<li class=\"list-group-item\">' + esc(item.title) + ' <small>#' + item.id + '</small></li>';",
                    '  }).join(\'\');',
                    "  return WDevBackend.html('<ul class=\"stack\">' + rows + '</ul>');",
                    '});',
                    '',
                    "WDevBackend.route('POST', '/api/ui/items', function (ctx) {",
                    '  var item = {',
                    '    id: Date.now(),',
                    "    title: ctx.body.title || 'Sin título',",
                    '    createdAt: new Date().toISOString()',
                    '  };',
                    '  ctx.store.items.push(item);',
                    "  return WDevBackend.html('<div class=\"alert alert-success\">Creado: ' + esc(item.title) + '</div>');",
                    '});',
                    '',
                    "console.info('Rutas HTMX listas · GET/POST /api/ui/items');"
                ].join('\n') }
            ];
        }
        }
    ];

    function t(key, vars) { return I18n.t(key, vars); }

    function filesOf(template) {
        return typeof template.files === 'function' ? template.files() : template.files;
    }

    function card(template) {
        var files = filesOf(template).map(function (file) { return file.name; }).join(' · ');
        return '<button class="tpl-card" type="button" data-template="' + W.escapeHtml(template.id) + '">' +
            '<span class="tpl-card-top"><strong>' + W.escapeHtml(template.label) + '</strong>' +
            '<em>' + W.escapeHtml(template.badge) + '</em></span>' +
            '<small>' + W.escapeHtml(t(template.descKey)) + '</small>' +
            '<span class="tpl-files">' + W.escapeHtml(files) + '</span>' +
            '</button>';
    }

    function apply(id) {
        var template = CATALOG.filter(function (item) { return item.id === id; })[0];
        if (!template) return false;

        function run() {
            if (F && F.set) F.set(template.requires);
            else if (F && F.enable) F.enable(template.requires);
            W.replaceProject(filesOf(template), template.label);
            W.toast(t('tpl.toast', { name: template.label }));
        }

        W.showModal({
            title: t('tpl.confirm.title'),
            body: '<p>' + W.escapeHtml(t('tpl.confirm.body', { name: template.label })) + '</p>',
            buttons: [
                { label: t('modal.cancel'), className: 'btn-ghost' },
                { label: t('tpl.confirm.apply'), action: run }
            ]
        });
        return false;
    }

    function openPanel() {
        W.showModal({
            title: I18n.getLang() === 'en' ? 'Project templates' : 'Plantillas de proyecto',
            body: '<p class="fw-note">' + W.escapeHtml(t('tpl.note')) + '</p>' +
                '<div class="tpl-grid">' + CATALOG.map(card).join('') + '</div>',
            onOpen: function () {
                var modal = document.querySelector('.modal');
                if (modal) modal.classList.add('modal-wide');
                Array.prototype.forEach.call(document.querySelectorAll('[data-template]'), function (button) {
                    button.addEventListener('click', function () { apply(button.getAttribute('data-template')); });
                });
            },
            buttons: [
                { label: t('modal.cancel'), className: 'btn-ghost' }
            ]
        });
    }

    function init() {
        if (initialized) return;
        initialized = true;
        W = window.WDevAI || W;
        F = window.WDevFrameworks || F;
        if (!W) return;
        var button = document.getElementById('templates-btn');
        if (button) button.addEventListener('click', openPanel);
    }

    window.WDevTemplates = {
        catalog: CATALOG,
        openPanel: openPanel,
        apply: apply,
        filesOf: filesOf
    };

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
})();
