# amdev — Web Developer + IA

Carpeta principal del sitio de Alex M. Mesa (`amdev`). Aquí están el `index.html` y todos sus recursos.

## Estructura

```text
amdev/
├── index.html
└── assets/
    ├── hero.jpg / hero.webp
    ├── ico.jpg / ico.webp
    └── project-*.svg   # vistas previas del portafolio
```

## Cómo verlo

Abre `index.html` directamente o levanta un servidor local:

```bash
cd amdev
python3 -m http.server 8000
```

Luego entra en <http://localhost:8000>.

## Cómo publicarlo en GitHub Pages

Repo: `https://github.com/AMDev1991/amdev-webdeveloper-AI`
URL del sitio: `https://AMDev1991.github.io/amdev-webdeveloper-AI/`

El repo local ya tiene el commit inicial y el remoto `origin` configurado. Solo falta subirlo y activar Pages.

### Opción A: GitHub Desktop

1. Abre GitHub Desktop → **File → Add Local Repository**.
2. Selecciona esta carpeta `amdev`.
3. Verás un commit pendiente: pulsa **Push origin**.
4. En GitHub entra a **Settings → Pages**.
5. **Source: Deploy from a branch** → Branch: `main` / `(root)` → **Save**.
6. Espera 1-2 min y abre la URL del sitio.

### Opción B: navegador (sin terminal)

1. Entra a `https://github.com/AMDev1991/amdev-webdeveloper-AI`.
2. **Add file → Upload files** y sube `index.html` y la carpeta `assets/` completa.
3. **Commit changes** directo en `main`.
4. **Settings → Pages → Deploy from a branch → `main` / `(root)` → Save**.
5. Espera 1-2 min y abre la URL del sitio.

### Opción C: terminal

```bash
cd amdev
git push -u origin main
```

GitHub pedirá usuario y un **Personal Access Token** con permiso `repo` (la contraseña de la cuenta ya no sirve).

## Mejoras aplicadas

- Menú hamburguesa funcional en móvil.
- Selector ES/EN dentro del header, guardado en `localStorage` y con `html lang` dinámico.
- Sección de contacto real con email y WhatsApp.
- Portafolio con proyectos propios en SVG local, sin imágenes externas.
- `hero` e `icono` convertidos a WebP con respaldo JPG.
- SEO básico: description, Open Graph, favicon y datos estructurados `Person`.
- Accesibilidad: skip link, `focus-visible`, `aria-pressed`, `aria-expanded`, etiquetas en imágenes y texto oculto para lectores de pantalla.
- Año del copyright actualizado automáticamente.
- `scroll-padding-top` para que los anclajes no queden tapados por el header fijo.

## Pendiente de rellenar con datos reales

Busca estos marcadores en `index.html` y reemplázalos:

| Marcador | Dónde |
|---|---|
| `TU-DOMINIO` | `og:image`, `og:url`, JSON-LD |
| `TU-USUARIO` | GitHub e Instagram |
| `TU-PERFIL` | LinkedIn |
| `hola@amdev.dev` | Botón de email |
| `53XXXXXXXX` | WhatsApp |

También conviene sustituir los `project-*.svg` por capturas reales de tus proyectos cuando las tengas.
