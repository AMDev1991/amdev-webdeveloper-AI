# Documentación interactiva de phpMyAdmin · Español

Versión interactiva y **offline** de la documentación oficial en español de phpMyAdmin.

Integrada con **AMUI** (`amui.css`, copia local del framework de `/amui/`), con la cabecera, el footer, el selector de idioma y la navegación de amdev. El tema claro/oscuro usa el token `amui-theme`, igual que el resto de páginas AMUI.

## Cómo abrirla

- **Opción fácil:** abre `index.html` con doble clic en tu navegador.
- **Opción recomendada** (si quieres que las notas se guarden siempre sin restricciones de `file://`):
  abre una terminal en esta carpeta y ejecuta:

  ```powershell
  python -m http.server 8765
  ```

  y visita `http://localhost:8765/`.

## Qué incluye

- **24 páginas completas** de la documentación oficial en español (introducción, requisitos, instalación, configuración, guía de usuario, FAQ, seguridad, glosario, créditos…), con todo su texto, tablas, ejemplos de código e imágenes.
- **Navegación por 12 capítulos y 78 secciones**, con menú lateral filtrable, migas de pan, índice de cada página y enlaces anteriores/siguientes.
- **Búsqueda global** instantánea en todo el contenido (`/`), con fragmentos resaltados y salto directo a la sección.
- **Notas personales por capítulo**, guardadas automáticamente en el navegador.
- **Seguimiento de lectura**: marca capítulos como leídos, ve el progreso y retoma por donde lo dejaste.
- **Cuestionario interactivo** de 18 preguntas (se muestran 10 al azar) con explicación de cada respuesta.
- **Tema claro/oscuro**, botones para copiar código, vista de impresión y atajos de teclado (`/`, `←`, `→`, `h`, `n`, `?`, `Esc`).
- Enlace a la fuente original en cada página.

## Atajos de teclado

| Tecla | Acción |
| --- | --- |
| `/` | Buscar en toda la documentación |
| `←` / `→` | Capítulo anterior / siguiente |
| `h` | Ir al inicio |
| `n` | Abrir mis notas |
| `?` | Ver ayuda |
| `Esc` | Cerrar ventana o menú |

## Actualizar el contenido

Los datos están en `docs-data.js`, las imágenes en `images/`, el framework en `amui.css` y los ajustes de esta vista en `app.css`/`app.js`. Para volver a descargar la documentación desde la fuente oficial:

```powershell
python -m pip install requests beautifulsoup4
python generar_datos.py
```

Fuente: <https://docs.phpmyadmin.net/es/latest/> (documentación oficial traducida al español, rama `latest`).

> Nota: la documentación oficial en español está publicada en la rama de desarrollo `latest`, por lo que puede incluir novedades de versiones posteriores a la 5.2.3 instalada localmente. El contenido se conserva tal como lo publica el proyecto phpMyAdmin; algunas secciones pueden permanecer en inglés cuando aún no hay traducción disponible.
