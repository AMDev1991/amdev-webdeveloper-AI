<div align="center">

![Logo de wdevAI](assets/wdevai-logo.svg)

</div>

# wdevAI · IDE Web Development + IA

> **wdevAI** es un IDE web creado por **amdev** (Alex M. Mesa) para construir sitios con HTML, CSS y JavaScript e integrar IA. Mantiene la identidad visual de [amdev](https://amdev1991.github.io/amdev-webdeveloper-AI/): negro, rojo `#e31837`, Montserrat y selector ES/EN.

**Editor de código + vista previa en vivo + consola + asistente IA. Todo en el navegador, sin backend ni instalación.**

---

## ✨ Qué incluye

| Área | Funciones |
| --- | --- |
| 📁 **Explorador** | Archivos virtuales: crear, renombrar, eliminar, restablecer ejemplo, importar/exportar JSON. |
| ✍️ **Editor** | CodeMirror local (resaltado HTML/CSS/JS, números de línea, cierre automático de corchetes, pestañas). Autoguardado en `localStorage`. |
| ▶️ **Vista previa** | `iframe` con `srcdoc`: inyecta el CSS y JS del proyecto, recarga en vivo y modos escritorio/tablet/móvil. |
| 🖥️ **Consola** | Captura `console.log/info/warn/error` y errores JS (con stack) de la página dentro de un `iframe` aislado. |
| 🧩 **Extensiones propias** | Autocompletado, verificación de HTML/CSS/JS y ayudas de depuración sin servicios externos (ver sección más abajo). |
| 📦 **Frameworks locales** | React, Vue, Alpine, HTMX, Tailwind, Bootstrap y jQuery servidos desde `assets/vendor/`. Sin CDN ni build. |
| 🗄️ **Backend local** | API REST simulada (`/api/*`), SQLite embebido (sql.js) e IndexedDB (localForage) dentro de la vista previa. |
| 🎨 **AMUI integrado** | Framework CSS propio de amdev: base, componentes, datos, 35 interactivos, tienda y lite. Plantilla inicial y descarga de HTML único. |
| 🧱 **Plantillas** | Seis puntos de partida: AMUI, React (dashboard y catálogo), Vue, Alpine y HTMX + API local. |
| 🤖 **Asistente IA** | Chat con contexto del archivo activo, sugerencias rápidas y botones **Aplicar al archivo** / **Copiar**. Modo demo local o API real. |
| 🌐 **ES/EN** | Interfaz bilingüe con el mismo patrón `data-en`/`data-es` que la web de amdev. |
| ⌨️ **Atajos** | `Ctrl/Cmd+S` guardar · `Ctrl/Cmd+Enter` ejecutar/enviar · `Ctrl/Cmd+B` explorador · `Ctrl/Cmd+Shift+A` IA · `Ctrl/Cmd+Shift+F` frameworks · `Ctrl/Cmd+Space` autocompletar · `Ctrl/Cmd+Shift+V` verificar · `F9` breakpoint. |

---

## 🚀 Uso rápido

```bash
cd wdevAI
python3 -m http.server 8000
```

Abre <http://localhost:8000>. También funciona abriendo `index.html` directamente, aunque se recomienda servirlo por HTTP para el `iframe` y `localStorage`.

1. Edita `index.html`, `styles.css` o `app.js` en el panel central.
2. Pulsa **Ejecutar** (o `Ctrl+Enter`) y mira el resultado abajo.
3. Abre la pestaña **Consola** para ver mensajes y errores.
4. Escribe al asistente IA y pulsa **Aplicar al archivo** para insertar el código donde esté el cursor.

---

## 🤖 Modos del asistente

### 1. Modo demo (por defecto)

Sin clave ni conexión. Genera plantillas locales según la petición y el tipo de archivo activo:

- `landing` → hero + estilos
- `botón` → botón con estados `hover`/`focus`
- `navegación` → navbar responsive
- `chatbot` → ejemplo con `fetch` a un backend propio
- `SEO` → meta tags y canonical
- `explicar archivo` → resumen del archivo activo

Está marcado claramente como **MODO DEMO** para no confundirlo con un modelo real.

### 2. Modo API

Pulsa el engranaje ⚙️ y rellena:

| Campo | Ejemplo |
| --- | --- |
| Endpoint | `https://api.openai.com/v1/chat/completions` |
| Modelo | `gpt-4o-mini` |
| Clave API | `sk-...` |

Compatible con cualquier servicio que siga el formato `/v1/chat/completions` (OpenAI, OpenRouter, Groq, Ollama con CORS, etc.).

> **Importante de seguridad:** la clave se guarda solo en `localStorage` y se envía **directamente** desde tu navegador al endpoint. No hay servidor intermedio. Para proyectos públicos, lo recomendable es usar un backend propio que oculte la clave. El endpoint debe permitir peticiones CORS desde el navegador.

---

## 🧩 Extensiones nativas del IDE

Son **nuestras**, se ejecutan en el navegador y no necesitan servidores externos. Están en `assets/extensions.js` y usan addons de CodeMirror servidos localmente.

### Lo que ya estaba antes

- Resaltado de sintaxis HTML/CSS/JS.
- Números de línea y cierre automático de corchetes (`matchbrackets`, `closebrackets`).
- Vista previa con consola relay.

### Lo añadido ahora

| Extensión | Cómo usarla | Qué hace |
| --- | --- | --- |
| Autocompletado | `Ctrl+Space` o botón ✨ | Sugiere etiquetas/atributos HTML, propiedades CSS y palabras JS; **además añade las clases, IDs, variables CSS y funciones del propio proyecto** como sugerencias. |
| Verificación | `Ctrl+Shift+V` o botón 🛡️ | Analiza el archivo activo y muestra errores/avisos en la pestaña **Problemas** y en la barra de estado: HTML (lang, title, viewport, `alt`, IDs duplicados, etiquetas sin cerrar, saltos de encabezado), CSS (llaves, `;`, `!important`) y JS (sintaxis real del navegador, `==`, `var`, `console.log`, `debugger`, `TODO`). |
| Depuración | `F9` o botón 🐞 | Inserta `debugger;` en el cursor; la consola captura errores con **stack trace** y muestra la línea del `iframe`. |
| Navegación de incidencias | Clic en un problema | Salta a la línea/columna exacta del editor. |
| Verificación continua | automática | Al editar, analiza tras 400 ms y actualiza marcadores y contador. |

> Nota: la comprobación de sintaxis JS usa el motor del navegador (`new Function`). CSS/HTML usan verificadores propios ligeros; no intentan sustituir a un validador completo de W3C.

---

## 📦 Frameworks y backend locales

Botón del cubo en la barra superior o `Ctrl/Cmd+Shift+F`. Marca lo que necesitas, pulsa **Guardar y recargar** y la vista previa se reconstruye con esas librerías servidas desde `assets/vendor/frameworks/`.

### Frontend

| Paquete | Versión | Global que expone |
| --- | --- | --- |
| React 18 + Babel | 18.3.1 | `React`, `ReactDOM`; el script de usuario se marca como `text/babel` para JSX. |
| Vue 3 | 3.5.13 | `Vue` |
| Alpine.js | 3.14.9 | `Alpine` |
| HTMX | 2.0.4 | `htmx` |
| Tailwind Play CDN | 3.4.17 | Utilidades CSS en tiempo de ejecución |
| Bootstrap | 5.3.3 | CSS + `bootstrap` |
| jQuery | 3.7.1 | `$`, `jQuery` |

### Backend

| Paquete | Uso |
| --- | --- |
| **API REST local** (activa por defecto) | Intercepta `fetch('/api/...')` y responde JSON con latencia simulada. Incluye `GET /api/health`, `GET/POST /api/items`, `GET/PUT/DELETE /api/items/:id` y `WDevBackend.route(method, path, handler)` para crear las tuyas. El botón **Insertar ejemplo API** crea `api-test.js`. |
| **SQLite (sql.js ASM)** | `initSqlJs()` disponible sin WASM ni fetch adicional. Útil para probar consultas SQL en el navegador. |
| **IndexedDB (localForage)** | `localforage` disponible. Al activarlo, el `iframe` recibe `allow-same-origin` para poder usar almacenamiento del navegador. |

> **Importante:** es una simulación en el navegador, no un servidor real. El estado de la API local vive en memoria y se reinicia al recargar la vista previa; para un proyecto real, sustituye esas rutas por tu backend. No pongas claves secretas en el código del proyecto.

Licencias y orígenes de cada copia: [`assets/LICENSES.md`](assets/LICENSES.md).

---

## 🎨 AMUI · uso y despliegue rápido

AMUI es el framework CSS propio de amdev y ya está incluido en `assets/vendor/amui/`. Se sirve desde el IDE: sin CDN, sin npm y sin build.

1. Abre el panel de frameworks (`Ctrl/Cmd+Shift+F`) → grupo **AMUI**.
2. Marca **AMUI base** y, si quieres interactividad, **AMUI interactivo (35)**. Opcionalmente **AMUI tienda** o **AMUI lite** como alternativa mínima. Pulsa **Guardar y recargar**.
3. Pulsa **Insertar plantilla AMUI**. Si ya existen `index.html`, `styles.css` y `app.js`, aparece una confirmación antes de sobrescribirlos.
4. Pulsa **Ejecutar**: la vista previa recibe los CSS en `<head>` y `amui.js` al final del `<body>`.
5. Pulsa **Descargar HTML único**: se genera `wdevai-site.html` con todo el CSS y el JS incrustados. Un solo archivo, listo para subir a cualquier hosting estático.

| Módulo AMUI | Archivos | Para qué |
| --- | --- | --- |
| Base | `amui.css`, `amui-components.css`, `amui-data.css` | Tokens, botones, tarjetas, formularios, tablas, gráficos y esquemas. |
| Interactivo | `amui-interactive.css` + `amui.js` | Los 35 elementos: navbar, modal, carrusel, paleta de comandos, etc. |
| Tienda | `amui-store.css` + `amui-store.js` | Packs Pro, anuncios y carrito en `localStorage`. |
| Lite | `amui-lite.css` | Versión mínima descargable, sin JavaScript. |

> El modo interactivo y la tienda usan `localStorage` para recordar el tema y el carrito, por lo que activan `allow-same-origin` en el iframe de la vista previa. Los módulos Pro (`amui-pro.*`, `amui-studio.*`, `amui-enterprise.*`) **no** están incluidos: siguen en el área privada de AMUI.

---

## 🧱 Plantillas de proyecto

Botón de cuadrícula en la barra superior. Elige una, confirma y el IDE sustituye todos los archivos y activa los frameworks necesarios.

| Plantilla | Frameworks que activa | Archivos |
| --- | --- | --- |
| **AMUI · Landing** | AMUI base + interactivo | `index.html`, `styles.css`, `app.js` |
| **React · Dashboard** | React + Babel, AMUI base + interactivo | `index.html`, `styles.css`, `app.jsx` (métricas y tareas con `useState`) |
| **React · Catálogo** | React + Babel, AMUI base | `index.html`, `styles.css`, `app.jsx` (búsqueda, filtro y carrito) |
| **Vue 3 · Catálogo** | Vue 3, AMUI base | `index.html`, `styles.css`, `app.js` (directivas y `computed`) |
| **Alpine · Panel UI** | Alpine, AMUI base + interactivo | `index.html`, `styles.css`, `app.js` (`x-data`, `x-for`, `x-show`) |
| **HTMX · API local** | HTMX, API REST local, AMUI base | `index.html`, `styles.css`, `app.js` (rutas `/api/ui/items` con HTML) |

Notas:
- Los archivos `.jsx` se resaltan como JavaScript y Babel los compila en la vista previa. El verificador no aplica `new Function` a JSX; muestra un aviso informativo en su lugar.
- La API local intercepta tanto `fetch()` como `XMLHttpRequest`, por lo que HTMX funciona sin servidor. `WDevBackend.html()` permite responder fragmentos HTML.
- Tras aplicar una plantilla puedes usar **Descargar HTML único** para obtener un archivo autocontenido con React/Vue/Alpine/HTMX y AMUI incrustados.

---

## 📦 Estructura

```text
wdevAI/
├── index.html                 # Shell del IDE
├── README.md
├── assets/
│   ├── ide.css                # Tema, layout, paneles, modal, responsive
│   ├── ide.js                 # Proyecto virtual, CodeMirror, preview, consola
│   ├── i18n.js                # Diccionario ES/EN y selector de idioma
│   ├── extensions.js          # Autocompletado, lint y depuración propios
│   ├── frameworks.js          # Selector de frameworks/backends e inyección en preview
│   ├── templates.js           # Catálogo de plantillas y reemplazo de proyecto
│   ├── ai.js                  # Chat, modo demo y cliente OpenAI-compatible
│   ├── backend/
│   │   └── wdevai-api.js      # API REST simulada para el iframe
│   ├── LICENSES.md            # Origen y licencias de las copias locales
│   ├── wdevai-logo.svg
│   └── vendor/
│       ├── codemirror/        # CodeMirror 5.65.16 servido localmente
│       │   ├── codemirror.min.(css|js)
│       │   ├── mode/ (xml, javascript, css, htmlmixed)
│       │   ├── theme/material-darker.min.css
│       │   └── addon/
│       │       ├── edit/ (matchbrackets, closebrackets)
│       │       ├── hint/ (show-hint, xml/css/html/javascript/anyword)
│       │       └── lint/ (lint)
│       ├── amui/              # Framework CSS propio de amdev (uso libre)
│       │   ├── amui.css, amui-components.css, amui-data.css
│       │   ├── amui-interactive.css, amui-lite.css, amui-store.css
│       │   └── amui.js, amui-store.js
│       └── frameworks/        # Copias locales, sin CDN
│           ├── react/ (React 18 + Babel)
│           ├── vue/
│           ├── alpine/
│           ├── htmx/
│           ├── tailwind/
│           ├── bootstrap/
│           ├── jquery/
│           ├── sqljs/ (ASM + WASM)
│           └── localforage/
```

---

## 🌍 Publicación en GitHub Pages

Igual que el sitio de amdev:

1. Crea el repo (por ejemplo `wdevai`).
2. `git init -b main && git add . && git commit -m "wdevAI · IDE Web Dev + IA"`.
3. `git remote add origin https://github.com/TU-USUARIO/wdevai.git && git push -u origin main`.
4. En **Settings → Pages**: *Deploy from a branch* → `main` / `(root)`.
5. URL: `https://TU-USUARIO.github.io/wdevai/`.

No hay dependencias de build: es HTML, CSS y JS estáticos. Las fuentes de Google Fonts son opcionales (hay fallback de sistema).

---

## 🔗 Relación con amdev

wdevAI usa la misma paleta, tipografía y sistema de idiomas que [amdev — Web Developer + IA](https://amdev1991.github.io/amdev-webdeveloper-AI/). Puedes añadir un enlace desde el sitio principal insertando esto en su menú:

```html
<li><a href="https://TU-USUARIO.github.io/wdevai/" target="_blank" rel="noopener noreferrer">wdevAI</a></li>
```

---

<p align="center">© <span id="year">2026</span> wdevAI by <strong>amdev</strong> · Desarrollador Web + IA.</p>
