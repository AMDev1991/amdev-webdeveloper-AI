# AMUI Desktop Theme · Cinnamon + XFCE · Linux Mint

Paquete completo Cinnamon + XFCE para Linux Mint. Publicado como página `index.html` y como ZIP `cinnamon-xfce-linuxmint.zip`.

Paquete de escritorio derivado de `../amui.css`: tema Cinnamon/GTK, decoración
de ventanas, iconos Qogir redondeados y fondos tecnológicos. Todo usa la misma
paleta del framework.

| Token AMUI | Valor | Uso en el escritorio |
| --- | --- | --- |
| `--am-bg` | `#050505` | panel, overview, diálogos |
| `--am-surface` | `#121212` | ventanas, menús, tarjetas |
| `--am-surface-2` | `#1a1a1a` | controles, botones, hover |
| `--am-fg` | `#ffffff` | texto principal |
| `--am-muted` | `#a0a0a0` | texto secundario e iconos |
| `--am-accent` | `#e31837` | selección, foco, botón primario |
| `--am-accent-2` | `#ff4d6d` | hover, realce |
| `--am-success` | `#22c55e` | éxito/estado |

## Contenido

```
cinnamon-theme/
├─ build_amui_theme.py       ← tema Cinnamon + GTK + metacity + xfwm4
├─ build_amui_icons.py       ← AMUI-Icons (Qogir redondeado y recoloreado)
├─ build_amui_wallpapers.py  ← 4 fondos tecnológicos en 4 resoluciones
├─ install.sh                ← instala y aplica todo al escritorio actual
├─ apply_xfce.sh             ← aplica AMUI a una sesión Xfce ya instalada
├─ install_cinnamon.sh       ← instala Cinnamon completo (apt) y aplica AMUI
├─ apply_cinnamon.sh         ← solo aplica AMUI a una sesión Cinnamon
├─ preview.html              ← vista previa navegable (iconos, fondos, escritorio)
├─ presentacion.html         ← presentación completa del tema (resumen, paleta, rutas)
├─ preview-icons/            ← iconos usados por las páginas HTML
├─ preview-wallpapers/       ← miniaturas de los fondos para las páginas HTML
├─ capturas/                 ← captura real del escritorio
├─ README.md
├─ AMUI/                     ← tema generado (~/.themes/AMUI)
└─ wallpapers/               ← fondos generados (también en ~/.local/share/backgrounds/amui)
```

Destinos instalados:

- `~/.themes/AMUI` — tema de shell, GTK2/3/4, libadwaita, metacity y xfwm4.
- `~/.local/share/icons/AMUI-Icons` — iconos.
- `~/.local/share/backgrounds/amui` — fondos.
- `~/.local/share/fonts/Montserrat` — tipografía del framework.

## Vista previa

Abre `preview.html` para ver los iconos, los cuatro fondos y una simulación del
escritorio, o `presentacion.html` para la presentación completa del proyecto
(resumen, paleta, cobertura de Xfce, verificación, rutas y comandos):

```bash
xdg-open ~/Escritorio/amdev/amui/cinnamon-theme/presentacion.html
xdg-open ~/Escritorio/amdev/amui/cinnamon-theme/preview.html
```

## Cobertura en Xfce

El paquete está pensado para una sesión Xfce completa, no solo para las ventanas
GTK:

| Pieza | Qué se aplica |
| --- | --- |
| Panel (`xfce4-panel`) | fondo `#050505`, hover/activo con `#e31837`, etiquetas blancas |
| Whisker Menu | ventana `#121212`, búsqueda, selección y botones AMUI |
| Ventanas (xfwm4) | tema `AMUI`, barra de título oscura, borde superior rojo, Montserrat Bold |
| Thunar | barra lateral, vista de archivos, selección roja, barra de herramientas |
| Terminal | fondo `#050505`, cursor `#e31837`, paleta ANSI AMUI, Montserrat 11 |
| Notificaciones | `xfce4-notifyd` con tarjeta oscura y borde izquierdo rojo |
| Apps GTK2/3/4 | tema completo + libadwaita |

`install.sh` deja el panel con el estilo del tema (`background-style=0`), los
iconos `AMUI-Icons`, Montserrat 10/11 y el fondo `amui-grid`. Los ajustes de
terminal se escriben en `~/.config/xfce4/terminal/terminalrc`.

## Instalar

```bash
cd ~/Escritorio/amdev/amdev/cinnamon-xfce-linuxmint
chmod +x *.sh
./install.sh              # tema + iconos + fuente + fondos y aplica al escritorio
./install.sh --no-apply   # solo genera/instala, sin cambiar la sesión
./install.sh --force      # regenera iconos y fondos desde cero
```

`install.sh` detecta Xfce, Cinnamon o GNOME y aplica lo que corresponde. Si
Qogir no está instalado, lo descarga; si falta Montserrat, la descarga.

Para reaplicar solo el estilo en Xfce, sin regenerar nada:

```bash
./apply_xfce.sh
```

## Modo Cinnamon completo

La máquina tiene Linux Mint 22.3 **Xfce** y Cinnamon no está instalado. Para
tener la sesión Cinnamon completa junto a Xfce (no borra Xfce):

```bash
./install_cinnamon.sh
```

Pide tu contraseña porque instala paquetes con `apt`:

```
cinnamon cinnamon-l10n nemo nemo-fileroller
xdg-desktop-portal-xapp xapp-symbolic-icons
```

Después aplica tema, iconos, Montserrat, fondo y panel. Luego cierra sesión y
elige **Cinnamon** en el icono de sesión de la pantalla de acceso.

Si ya tienes Cinnamon en otro equipo, basta:

```bash
./apply_cinnamon.sh
```

## Iconos · AMUI-Icons

Base: [Qogir](https://github.com/vinceliuice/Qogir-icon-theme) (GPL-3+).
El generador:

1. Copia Qogir y materializa enlaces externos.
2. Lleva azules, cianes y violetas al rojo AMUI conservando brillo y saturación.
3. Aumenta el radio de las esquinas de los rectángulos grandes (aspecto más
   redondeado que Qogir).
4. Sustituye las carpetas por una carpeta AMUI propia con glifos de Descargas,
   Documentos, Música, Imágenes, Vídeo, Plantillas, Público, Favoritos, Sistema
   y Home.

```bash
python3 build_amui_icons.py
# o con otra base:
python3 build_amui_icons.py --base ~/.local/share/icons/Qogir --dest ~/.local/share/icons/AMUI-Icons
```

## Fondos · wallpapers

Cuatro variantes, en 3840×2160, 2560×1440, 1920×1080 y 1360×768:

| Archivo | Estilo |
| --- | --- |
| `amui-grid` | rejilla en perspectiva, sol y partículas (por defecto) |
| `amui-circuit` | pistas de circuito, nodos y chip central |
| `amui-waves` | ondas de luz y matriz de puntos |
| `amui-carbon` | fibra de carbono con costuras y panel técnico |

```bash
python3 build_amui_wallpapers.py
```

`install.sh` aplica `amui-grid`; puedes cambiar de fondo desde Apariencia o
`xfconf-query` / `gsettings`.

## Aplicar y deshacer

- **Cinnamon:** Apariencia → Temas → *AMUI*; Iconos → *AMUI-Icons*; Fondo →
  *amui-grid*. O ejecuta `apply_cinnamon.sh`.
- **Xfce:** Apariencia → Estilo → *AMUI*; Ventanas → *AMUI*; Iconos →
  *AMUI-Icons*.
- **Volver atrás (Xfce):**
  ```bash
  xfconf-query -c xsettings -p /Net/ThemeName -s Nordic-darker
  xfconf-query -c xfwm4 -p /general/theme -s Nordic-darker
  xfconf-query -c xsettings -p /Net/IconThemeName -s Papirus-Dark
  ```

## Notas

- El tema es oscuro, el estado por defecto de `amui.css`.
- Los colores de error/aviso se derivan del acento (`#ff6b6b`) para no añadir
  una paleta nueva.
- Las bases Mint (GPL-3+) y Qogir (GPL-3+) se transforman en el momento; los
  archivos generados viven en tu carpeta personal.
