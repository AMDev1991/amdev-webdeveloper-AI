#!/usr/bin/env bash
# AMUI · aplica el estilo completo a la sesión Xfce actual.
# Requiere haber generado/instalado antes (./install.sh --no-apply).
set -euo pipefail

THEME_DIR="$HOME/.themes/AMUI"
ICON_DIR="$HOME/.local/share/icons/AMUI-Icons"
WALL_DIR="$HOME/.local/share/backgrounds/amui"

for dir in "$THEME_DIR" "$ICON_DIR" "$WALL_DIR"; do
  if [ ! -d "$dir" ]; then
    echo "Falta $dir — ejecuta primero: ./install.sh --no-apply" >&2
    exit 1
  fi
done

# ---------------------------------------------------------------------------
# 1. Tema GTK, iconos, fuente y cursor
# ---------------------------------------------------------------------------
xfconf-query -c xsettings -p /Net/ThemeName -s AMUI
xfconf-query -c xsettings -p /Net/IconThemeName -s AMUI-Icons
xfconf-query -c xsettings -p /Gtk/FontName -s "Montserrat 10"
xfconf-query -c xsettings -p /Gtk/CursorThemeName -s Bibata-Modern-Classic
xfconf-query -c xsettings -p /Gtk/CursorThemeSize -s 24

xfconf-query -c xfwm4 -p /general/theme -s AMUI
xfconf-query -c xfwm4 -p /general/title_font -s "Montserrat Bold 10"

# ---------------------------------------------------------------------------
# 2. Panel: que use el estilo del tema (fondo AMUI y hover rojo)
# ---------------------------------------------------------------------------
xfconf-query -c xfce4-panel -p /panels/panel-1/background-style -s 0

# ---------------------------------------------------------------------------
# 3. Iconos del escritorio
# ---------------------------------------------------------------------------
xfconf-query -c xfce4-desktop -p /desktop-icons/font-size -s 10 2>/dev/null || \
  xfconf-query -c xfce4-desktop -p /desktop-icons/font-size -s 10 -t double
xfconf-query -c xfce4-desktop -p /desktop-icons/icon-size -s 48 2>/dev/null || true

# ---------------------------------------------------------------------------
# 4. Fondo AMUI adaptado a la resolución real de cada monitor
# ---------------------------------------------------------------------------
pick_wallpaper() {
  local monitor="$1" geometry width height res rw rh
  geometry="$(xrandr --query 2>/dev/null | awk -v m="$monitor" '
    $1 == m { for (i = 2; i <= NF; i++) if ($i ~ /^[0-9]+x[0-9]+\+/) { print $i; exit } }
  ')"
  width="${geometry%%x*}"
  height="${geometry#*x}"
  height="${height%%+*}"
  for res in 3840x2160 2560x1440 1920x1080 1360x768; do
    rw="${res%x*}"
    rh="${res#*x}"
    if [ "$width" = "$rw" ] && [ "$height" = "$rh" ] && [ -f "$WALL_DIR/amui-grid-$res.png" ]; then
      printf '%s\n' "$WALL_DIR/amui-grid-$res.png"
      return
    fi
  done
  printf '%s\n' "$WALL_DIR/amui-grid-1920x1080.png"
}

while IFS= read -r prop; do
  monitor="$(printf '%s' "$prop" | sed -E 's#.*/monitor([^/]+)/.*#\1#')"
  xfconf-query -c xfce4-desktop -p "$prop" -s "$(pick_wallpaper "$monitor")"
done < <(xfconf-query -c xfce4-desktop -l | grep '/last-image$')

while IFS= read -r prop; do
  xfconf-query -c xfce4-desktop -p "$prop" -s 5
done < <(xfconf-query -c xfce4-desktop -l | grep '/image-style$')

# ---------------------------------------------------------------------------
# 5. Terminal (solo si no hay configuración propia, para no pisarla)
# ---------------------------------------------------------------------------
TERMINALRC="$HOME/.config/xfce4/terminal/terminalrc"
if [ ! -f "$TERMINALRC" ]; then
  mkdir -p "$(dirname "$TERMINALRC")"
  cat > "$TERMINALRC" <<'EOF'
[Configuration]
FontName=Montserrat 11
MiscAlwaysShowTabs=FALSE
MiscBell=FALSE
MiscBellUrgent=FALSE
MiscBordersDefault=TRUE
MiscCursorBlinks=TRUE
MiscCursorShape=TERMINAL_CURSOR_SHAPE_BLOCK
MiscDefaultGeometry=110x30
MiscInheritGeometry=FALSE
MiscMenubarDefault=FALSE
MiscMouseAutohide=FALSE
MiscMouseWheelZoom=TRUE
MiscToolbarDefault=FALSE
MiscConfirmClose=TRUE
MiscCycleTabs=TRUE
MiscTabCloseButtons=TRUE
MiscTabCloseMiddleClick=TRUE
MiscTabPosition=GTK_POS_TOP
MiscHighlightUrls=TRUE
MiscScrollAlternateScreen=TRUE
ColorUseTheme=FALSE
ColorForeground=#ffffff
ColorBackground=#050505
ColorCursor=#e31837
ColorSelection=#e31837
ColorSelectionUseDefault=FALSE
ColorBold=#ffffff
ColorBoldUseDefault=FALSE
ColorPalette=#1a1a1a;#e31837;#22c55e;#ff8da4;#ff4d6d;#ff4d6d;#a0a0a0;#d0d0d0;#5a5a5a;#ff6b6b;#4ade80;#ffd9df;#ff8da4;#ffb3c1;#e0e0e0;#ffffff
EOF
  echo "· terminalrc creado con la paleta AMUI"
else
  echo "· terminalrc existente: no se modifica"
fi

# ---------------------------------------------------------------------------
# 6. Refrescar
# ---------------------------------------------------------------------------
xfce4-panel -r >/dev/null 2>&1 || true
xfdesktop --reload >/dev/null 2>&1 || true

echo "AMUI aplicado a Xfce: tema, ventanas, panel, iconos, fuente y fondo."
echo "Las terminales ya abiertas conservan su paleta; abre una nueva para verla."
