# Copias locales y licencias

Todas las dependencias de `wdevAI` se sirven desde este repositorio; no se cargan desde CDN en tiempo de ejecución. Se descargaron de las fuentes oficiales indicadas y conservan su licencia original.

| Paquete | Versión | Archivos | Fuente | Licencia |
| --- | --- | --- | --- | --- |
| **AMUI (módulos base)** | copia local actual | `vendor/amui/**` | Repo `amui/` de amdev | Uso libre (ver `amui/legal/LICENCIA.md`) |
| CodeMirror | 5.65.16 | `vendor/codemirror/**` | cdnjs / codemirror.net | MIT |
| React | 18.3.1 | `vendor/frameworks/react/react*.js` | cdnjs | MIT |
| Babel Standalone | 7.26.4 | `vendor/frameworks/react/babel.min.js` | unpkg (@babel/standalone) | MIT |
| Vue | 3.5.13 | `vendor/frameworks/vue/vue.global.prod.js` | cdnjs | MIT |
| Alpine.js | 3.14.9 | `vendor/frameworks/alpine/alpine.min.js` | jsDelivr | MIT |
| HTMX | 2.0.4 | `vendor/frameworks/htmx/htmx.min.js` | unpkg | BSD-2-Clause |
| Tailwind CSS Play CDN | 3.4.17 | `vendor/frameworks/tailwind/tailwind.min.js` | cdn.tailwindcss.com | MIT |
| Bootstrap | 5.3.3 | `vendor/frameworks/bootstrap/**` | jsDelivr | MIT |
| jQuery | 3.7.1 | `vendor/frameworks/jquery/jquery.min.js` | code.jquery.com | MIT |
| sql.js | 1.x (ASM + WASM) | `vendor/frameworks/sqljs/**` | sql.js.org | MIT |
| localForage | 1.10.0 | `vendor/frameworks/localforage/localforage.min.js` | jsDelivr | Apache-2.0 |

## Código propio de wdevAI

`ide.js`, `extensions.js`, `frameworks.js`, `templates.js`, `ai.js`, `backend/wdevai-api.js`, `i18n.js`, `ide.css`, `index.html` y `wdevai-logo.svg` son creación de **amdev** (Alex M. Mesa) para este proyecto. Las plantillas incluidas en `templates.js` también son código propio.

La API REST local (`backend/wdevai-api.js`) es una implementación propia de simulación de rutas; no es Express, Fastify ni otro framework de servidor.

## AMUI

AMUI también es creación de **amdev**. Según `amui/legal/LICENCIA.md`, los módulos base incluidos aquí (`amui.css`, `amui-components.css`, `amui-data.css`, `amui-interactive.css`, `amui-lite.css`, `amui-store.css`, `amui.js`, `amui-store.js`) son de **uso libre**, incluso en proyectos de clientes.

No se incluyen los módulos Pro (`amui-pro.*`, `amui-studio.*`, `amui-enterprise.*`): permanecen en `amui/privado/` y se entregan solo tras la compra. La plantilla inicial de wdevAI usa únicamente los módulos libres.
