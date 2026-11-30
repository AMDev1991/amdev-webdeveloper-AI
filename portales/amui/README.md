# AMUI

Tu estilo visual de amdev convertido en un framework CSS de un solo archivo, con componentes extra opcionales.

**Abre `index.html` en el navegador: ahí está la guía completa desde cero.**

Para crear una página nueva, copia `plantilla.html` y edítalo. No hay npm, no hay build, no hay que instalar nada.

La cabecera de la guía no lista los 16 apartados: tiene **Inicio** y cuatro menús desplegables —**Fundamentos**, **Herramientas**, **Elementos** y **Tienda**—. Desde **Elementos** se accede directamente a los nueve grupos de interactivos; desde **Tienda** se entra a los tres packs Pro. En móvil los menús se abren dentro del botón ☰ y se cierran al elegir un destino.

```
amui/
├─ index.html            ← guía (empieza aquí)
├─ plantilla.html        ← página vacía para copiar
├─ amui.css              ← base: tokens, botones, tarjetas, tablas, formularios
├─ amui-components.css   ← extra: dropdown, tabs, modal, toast, paginación, etc.
├─ amui-data.css         ← datos: galería, logos, esquema BD, gráficos, fórmulas
├─ amui-interactive.css  ← pack: navbar, popups, combobox, carrusel, etc. (35)
├─ amui-lite.css         ← CSS mínimo gratuito y descargable
├─ amui-store.css        ← tienda Pro, anuncios animados y plantillas
├─ amui-store.js         ← carrito, pedido, filtros y vista previa
├─ MODELO_NEGOCIO.md     ← precios, licencia, funnel, cobro y métricas
├─ legal/                ← licencia, privacidad, términos y reembolsos
├─ servidor/             ← acceso por clave, sesiones y descargas privadas
├─ privado/              ← módulos Pro, ZIPs, fragmento y generador (no público)
├─ .gitignore            ← excluye ZIPs, módulos Pro, base y claves
├─ plantillas/           ← 6 sitios de ejemplo (3 sencillos y 3 Pro)
└─ amui.js               ← tema, menú, copiar, tabs, modal, toast + los 35
```

## Uso mínimo

```html
<head>
  <link rel="stylesheet" href="amui.css">
  <link rel="stylesheet" href="amui-components.css"> <!-- opcional -->
  <link rel="stylesheet" href="amui-data.css">       <!-- opcional -->
  <link rel="stylesheet" href="amui-interactive.css"> <!-- opcional -->
  <link rel="stylesheet" href="amui-store.css">       <!-- opcional: tienda -->
</head>
<body>
  ...
  <script src="amui.js"></script>            <!-- opcional -->
  <script src="amui-store.js"></script>      <!-- opcional: tienda -->
</body>
```

Si solo quieres lo mínimo y descargable gratis, usa `amui-lite.css`: trae tokens, botones, tarjetas, campos, tablas y utilidades, sin JavaScript ni dependencias. Se ofrece desde la sección 14 de la guía.

Los módulos Pro (`amui-pro.*`, `amui-studio.*`, `amui-enterprise.*`) ya no están en esta carpeta pública: viven en `privado/pro/modulos/` y se entregan en el ZIP tras la compra.

## Paleta (no hay más colores)

| Variable | Oscuro | Claro |
| --- | --- | --- |
| `--am-bg` | `#050505` | `#f7f7f8` |
| `--am-surface` | `#121212` | `#ffffff` |
| `--am-surface-2` | `#1a1a1a` | `#f0f0f2` |
| `--am-fg` | `#ffffff` | `#141416` |
| `--am-muted` | `#a0a0a0` | `#5f6068` |
| `--am-accent` | `#e31837` | `#e31837` |
| `--am-accent-2` | `#ff4d6d` | `#d81b3f` |
| `--am-border` | `rgba(255,255,255,.1)` | `rgba(0,0,0,.12)` |
| `--am-success` | `#22c55e` | `#16a34a` |

El verde es el único color extra y ya estaba en tu sitio (el punto de «disponible»). Todo lo demás se deriva de estas variables con `color-mix()`.

Para activar el modo claro: `<html data-theme="light">` o el botón `data-am-theme` (lo guarda en `localStorage`).

## Componentes extra

Grupo de botones, desplegable con `<details>`, lista agrupada, paginación, progreso, alertas cerrables, acordeón, pestañas, modal `<dialog>`, toast, spinner, skeleton, tooltip CSS, input group, variantes de tabla, `ratio` y `card-img-top`.

Todos los ejemplos funcionando están en la sección 7 de `index.html`.

## Componentes de datos (sección 8)

1. `.figure` / `.gallery` — imágenes con pie de foto.
2. `.logo-cloud` — nube de logos con monogramas o `<img>`.
3. `.schema` — tabla de base de datos con PK/FK/UNIQUE.
4. `.bar-chart` / `.bar-plot` — barras horizontales y verticales con `--value`.
5. `.route` — ruta de pasos, vertical u horizontal.
6. `.flow` — esquema de flujo con ramas.
7. `.graph` — grafo de nodos en SVG inline.
8. `.formula-set` — fórmulas habituales con `sub`/`sup`.
9. `.sparkline` — minigráfico de línea en SVG.
10. `.donut` — anillo de porcentaje con `--pct`.

Ninguno usa librerías externas ni colores nuevos: los SVG y los gradientes leen las variables `--am-*`.

## Pack interactivo (sección 9)

La sección está dividida en **9 grupos** con una barra de menús desplegables para saltar entre ellos. El navbar de ejemplo es **estático** para que no se desplace; añade `is-sticky` si quieres fijarlo.

1. `.navbar` — barra con enlaces y botón móvil (`data-am-menu`); opcionalmente `is-sticky`.
2. `.nav-drawer` — cajón lateral (`data-am-drawer-open` / `data-am-drawer-close`).
3. `.window` — ventana arrastrable con Pointer Events (`data-am-window`).
4. `.float-panel` — panel flotante y popover (`data-am-float`).
5. `.menu-item` — menú desplegable con atajos `kbd`.
6. `.popconfirm-actions` — confirmación dentro del popover (`data-am-popconfirm`).
7. `.context-menu` — menú contextual con clic derecho (`data-am-context`).
8. `.select-trigger` — select personalizado (`data-am-select`).
9. `.combobox` — combo con búsqueda y teclado (`data-am-combobox`).
10. `.modal` — cuadro de diálogo nativo (`data-am-open`).
11. `.sheet` — hoja lateral `<dialog>` (`data-am-open`).
12. `.carousel` — carrusel con scroll-snap y puntos (`data-am-carousel`).
13. `.accordion-stack` — acordeón de apertura única (`data-am-accordion`).
14. `.check-list` — lista con contador (`data-am-checklist`).
15. `.sortable-list` — lista ordenable por arrastre (`data-am-sortable`).
16. `.command-overlay` — paleta de comandos con filtro (`data-am-command-open`).
17. `.snackbar` — aviso inferior con barra de tiempo (`data-am-snackbar`).
18. `.switch` — interruptor (`data-am-switch`).
19. `.slider` — deslizador (`data-am-slider`).
20. `.stepper` — contador paso a paso (`data-am-stepper`).
21. `.rating` — valoración con estrellas (`data-am-rating`).
22. `.file-drop` — zona de arrastrar archivos (`data-am-dropzone`).
23. `.clipboard-field` — copiar al portapapeles (`data-am-clipboard`).
24. `.countdown` — cuenta atrás (`data-am-countdown`).
25. `.theme-segment` — selector claro/oscuro (`data-am-theme-segment`).

El carrusel ocupa **toda la fila** mediante `.full-row`; el acordeón y los demás elementos quedan en la fila inferior.

Todo se activa con `amui-interactive.css` + `amui.js`. No hay Radix, Shoelace ni Mantine: solo se toman sus ideas (popovers, comandos, hojas laterales) y se escriben con HTML, CSS y JS propios. Cero dependencias y sin colores nuevos.

## Pack final (sección 10)

26. `.breadcrumb` — migas de pan.
27. `.avatar` / `.avatar-stack` — avatares con punto de estado.
28. `.chip` / `.chip-input` — etiquetas eliminables y campo para añadir (`data-am-chip-add`).
29. `.empty-state` — estado vacío con acción.
30. `.tree` — árbol de archivos plegable (`data-am-tree-toggle`).
31. `.status-banner` — banner cerrable (`data-am-banner-close`).
32. `.bottom-nav` — navegación inferior; `bottom-nav-fixed` para fijarla.
33. `.fab` / `.fab-menu` — botón flotante con acciones (`data-am-fab`).
34. `.data-table` — tabla con filtro y orden (`data-am-table`).
35. `.date-field` — fecha nativa con salida legible (`data-am-date`).

Con este pack suman **35 elementos interactivos** en total.

## Tienda de packs Pro (sección 11)

Se activa con `amui-store.css` + `amui-store.js`, cargados después del resto. Tres packs de pago único:

| Pack | Precio | Elementos | Grupos |
| --- | --- | --- | --- |
| Starter Pro | USD 3 | 10 | interfaz, datos, acciones y negocio |
| Studio Pro | USD 10 | 29 | incluye Starter + 19 nuevos |
| Enterprise Pro | USD 25 | 60 | incluye Studio + 31 exclusivos y plantillas Pro |

Los elementos se repiten entre packs a propósito: en el superior se entregan en versión Pro ampliada. Clases nuevas: `.store-hero`, `.price-card`, `.pack-list`, `.pro-badge`, `.compare-table`, `.data-table`, `.promo-ticker`, `.promo-chip`, `.ad-rotator`, `.pro-btn`, `.pro-card`, `.pro-input` y `.pro-table`.

El carrito usa `localStorage` (`amui-cart`). El botón «Preparar pedido» pide el correo del comprador, genera un resumen copiable y un `mailto:` a **amdevfrontend@gmail.com**. **La tienda no cobra sola**: la vía de pago está pendiente de elegir y los tres valores de `PAYMENT_LINKS` en `amui-store.js` siguen siendo marcadores. Hasta entonces los botones de pago avisan en lugar de abrir enlaces falsos.

El modelo completo (producto, licencia, funnel, cobro, entrega, métricas, upsell y riesgos) está en `MODELO_NEGOCIO.md`.

## AMUI Pro · área privada (sección 14)

Los 60 elementos Pro salieron de la guía pública. Se ven en una página aparte, protegida por una clave de un solo uso, y sus módulos se descargan solo desde esa área o dentro del ZIP entregado por correo.

La guía pública ofrece dos cosas: `amui-lite.css` (CSS mínimo gratuito) y el acceso al área privada. Los packs siguen siendo:

| Pack | Precio | Elementos |
| --- | --- | --- |
| Starter Pro | USD 3 | 10 |
| Studio Pro | USD 10 | 29 (incluye Starter) |
| Enterprise Pro | USD 25 | 60 (incluye Studio y plantillas Pro) |

### Qué hay detrás de la clave

- **Starter (10):** botón con carga, tooltip Pro, segmentado, badge, ver más, validación en vivo, filtro con contador, snackbar con Deshacer, banner de cookies y lightbox.
- **Studio (19 nuevos):** notificaciones, edición en sitio, alertas, avatar, ayuda, tabla paginada, rangos, métricas, actividad, Kanban, asistente, cargar más, exportar, idiomas, confirmación, facturación mensual/anual, testimonios, newsletter y onboarding.
- **Enterprise (31 nuevos):** comandos, atajos, historial, widgets, skeleton, drawer anidado, pestañas, tema del sistema, mapa de calor, Gantt, gráficos, uptime, auditoría, plan, columnas, pivot, mapa, importación, exportación masiva, lotes, búsquedas, compartir, autoguardado, drag and drop, consentimiento, factura, organizaciones, SLA, tokens y licencia de equipo.

Los atributos `data-am-*` exactos, el código y los módulos CSS/JS están dentro del ZIP y del área privada. No se publican en el repositorio.

## Anuncios animados

- `.promo-ticker` — cinta superior en movimiento; se pausa al pasar el ratón y se puede cerrar (`data-am-promo-close`).
- `.promo-chip` — aviso flotante inferior con balanceo y pulso.
- `.ad-rotator` — tres anuncios que rotan solos dentro de la tienda.

Todos respetan `prefers-reduced-motion` y usan solo colores `--am-*`.

## Plantillas de ejemplo (sección 12)

Seis sitios reales en `plantillas/`, abribles directamente:

- Sencillas: `freelancer.html`, `agencia.html`, `consultoria.html`.
- Pro: `saas.html`, `empresa.html`, `panel.html`.
- Índice: `plantillas/index.html`.

Los botones «Vista previa» abren un `<dialog>` con un `iframe`; los filtros por tipo usan `data-am-template-filter`. Las Pro están incluidas en Enterprise Pro y muestran acabado Pro (bordes de degradado, tablas pegajosas, campos con foco reforzado).

## Modelo de negocio (sección 13)

Resumen de diez puntos con el detalle en `MODELO_NEGOCIO.md`. El correo público de la tienda es `amdevfrontend@gmail.com`. La vía de cobro sigue pendiente; los ZIPs privados ya están preparados en `privado/packs/`.

## Documentos legales

En `legal/` están las versiones completas, enlazadas desde el pie de la guía:

- `LICENCIA.md` — uso comercial permitido y usos prohibidos.
- `PRIVACIDAD.md` — qué se guarda en el navegador y qué se envía por correo.
- `TERMINOS.md` — qué se vende y cómo se entrega.
- `REEMBOLSOS.md` — cuándo procede y cómo pedirlo.

Cada ZIP incluye además un `LICENCIA.txt` personalizado con el número de pedido, el correo del comprador, la fecha y el importe.

## Entrega privada de los packs

`privado/` contiene el generador, los ZIPs, los módulos Pro y el fragmento de los 60 ejemplos. Todo eso está excluido por `.gitignore`; **nunca se sube a GitHub**.

```bash
cd privado
python3 generar_pedido.py --pack studio --pedido AMUI-XXXXXXXX --correo cliente@ejemplo.com
```

El archivo resultante queda en `privado/pedidos/` y ya trae dentro módulos, `ejemplo.html`, licencia y factura. Junto al ZIP se entrega la clave de acceso que habilita el área privada.

## Área privada

El servicio vive en `servidor/` y usa SQLite en un archivo local:

```bash
cd servidor
npm install
cp .env.example .env    # rellena sal, clave de administrador y SMTP
node servidor.js
# http://localhost:3000/acceso
```

- La clave se guarda solo como hash; se usa una vez y queda ligada al email o WhatsApp que la usó.
- Si se pierde, se envía un enlace de recuperación al mismo destino; la clave original no se revela.
- `/pro` sirve los 60 ejemplos solo con sesión válida; `/descarga/<pack>` comprueba el pack autorizado.
- `cli.js` crea lotes de 30 000–50 000 claves y entrega una por pedido.
- `/api/emitir` crea una clave tras el cobro y la envía por SMTP, o devuelve un enlace `wa.me`.

El detalle técnico está en `servidor/SQL.md`.

## Publicar en GitHub

1. Crear el repositorio con el contenido de esta carpeta `amui/`.
2. Comprobar que `.gitignore` excluye `*.zip`, `privado/pro/`, `servidor/datos/`, `servidor/node_modules/` y `.env`.
3. Subir solo la guía, CSS base, CSS lite, documentación, plantillas, `legal/` y el código del servidor (sin base ni credenciales).
4. GitHub Pages sirve la guía; el enlace «Entrar con mi clave» debe apuntar a la URL pública del servicio privado cuando lo subas a un servidor. Mientras tanto funciona en `localhost:3000`.

Pendiente para vender: elegir la vía de cobro y sustituir los `PAYMENT_LINKS`. Pendiente para facturar: datos fiscales y revisión de impuestos según el país de venta.
