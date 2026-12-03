#!/usr/bin/env bash
# AMUI · aplica el estilo completo a una sesión Cinnamon ya instalada.
set -euo pipefail

DIR="$(cd "$(dirname "$0")" && pwd)"
WALL="$HOME/.local/share/backgrounds/amui/amui-grid-3840x2160.png"

# 1. Aseguramos que tema, iconos, fondos y fuente existen.
python3 "$DIR/build_amui_theme.py" --apply >/dev/null
[ -d "$HOME/.local/share/icons/AMUI-Icons" ] || python3 "$DIR/build_amui_icons.py"
[ -f "$WALL" ] || python3 "$DIR/build_amui_wallpapers.py"

# 2. Tema del shell y de las aplicaciones.
gsettings set org.cinnamon.theme name AMUI
gsettings set org.cinnamon.desktop.interface gtk-theme AMUI
gsettings set org.cinnamon.desktop.interface icon-theme AMUI-Icons
gsettings set org.cinnamon.desktop.interface cursor-theme Bibata-Modern-Classic
gsettings set org.cinnamon.desktop.interface color-scheme prefer-dark 2>/dev/null || true
gsettings set org.gnome.desktop.interface color-scheme prefer-dark 2>/dev/null || true

# 3. Tipografía del framework.
gsettings set org.cinnamon.desktop.interface font-name 'Montserrat 10'
gsettings set org.cinnamon.desktop.interface document-font-name 'Montserrat 10'
gsettings set org.cinnamon.desktop.interface monospace-font-name 'Monospace 10'
gsettings set org.cinnamon.desktop.wm.preferences titlebar-font 'Montserrat Bold 10'
gsettings set org.cinnamon.desktop.wm.preferences theme AMUI
gsettings set org.cinnamon.desktop.wm.preferences button-layout ':minimize,maximize,close'

# 4. Fondo tecnológico AMUI.
gsettings set org.cinnamon.desktop.background picture-uri "file://$WALL" 2>/dev/null || true
gsettings set org.cinnamon.desktop.background picture-uri-dark "file://$WALL" 2>/dev/null || true
gsettings set org.cinnamon.desktop.background picture-options 'zoom' 2>/dev/null || true

# 5. Panel (solo si las claves existen; no rompe layouts personalizados).
if gsettings list-keys org.cinnamon 2>/dev/null | grep -qx panels-height; then
  gsettings set org.cinnamon panels-height "['1:44']" 2>/dev/null || true
fi
if gsettings list-keys org.cinnamon 2>/dev/null | grep -qx panels-enabled; then
  gsettings set org.cinnamon panels-enabled "['1:bottom']" 2>/dev/null || true
fi

echo "AMUI aplicado a Cinnamon: tema, iconos, fuente Montserrat y fondo."
echo "Cierra sesión y elige 'Cinnamon' en la pantalla de acceso."
