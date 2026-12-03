#!/usr/bin/env bash
# AMUI Desktop · instala tema, iconos, fuente y fondos, y aplica al escritorio.
# Uso: ./install.sh [--no-apply] [--force]
set -euo pipefail

DIR="$(cd "$(dirname "$0")" && pwd)"
APPLY=1
FORCE=0
for arg in "$@"; do
  case "$arg" in
    --no-apply) APPLY=0 ;;
    --force)    FORCE=1 ;;
  esac
done

# ---------------------------------------------------------------------------
# 1. Tema (Cinnamon + GTK + metacity + xfwm4)
# ---------------------------------------------------------------------------
if [ "$APPLY" -eq 1 ]; then
  python3 "$DIR/build_amui_theme.py" --apply
else
  python3 "$DIR/build_amui_theme.py"
fi

# ---------------------------------------------------------------------------
# 2. Montserrat (tipografía del framework)
# ---------------------------------------------------------------------------
if ! fc-list 2>/dev/null | grep -qi montserrat; then
  echo "· Descargando Montserrat…"
  mkdir -p "$HOME/.local/share/fonts/Montserrat"
  for w in Regular Medium SemiBold Bold ExtraBold Black; do
    curl -fsSL -m 40 -o "$HOME/.local/share/fonts/Montserrat/Montserrat-$w.ttf" \
      "https://github.com/JulietaUla/Montserrat/raw/master/fonts/ttf/Montserrat-$w.ttf" \
      || echo "  ! no se pudo descargar Montserrat $w"
  done
  fc-cache -f >/dev/null 2>&1 || true
fi

# ---------------------------------------------------------------------------
# 3. Iconos AMUI-Icons (base Qogir)
# ---------------------------------------------------------------------------
if [ "$FORCE" -eq 1 ] || [ ! -d "$HOME/.local/share/icons/AMUI-Icons" ]; then
  if [ ! -d "$HOME/.local/share/icons/Qogir" ]; then
    echo "· Instalando Qogir como base de iconos…"
    TMP="$(mktemp -d)"
    if git clone --depth 1 https://github.com/vinceliuice/Qogir-icon-theme.git \
         "$TMP/Qogir-icon-theme" >/dev/null 2>&1; then
      ( cd "$TMP/Qogir-icon-theme" && ./install.sh -t default -c all >/dev/null )
    else
      echo "  ! sin red para Qogir; se usarán los iconos actuales"
    fi
    rm -rf "$TMP"
  fi
  if [ -d "$HOME/.local/share/icons/Qogir" ]; then
    python3 "$DIR/build_amui_icons.py"
  fi
fi

# ---------------------------------------------------------------------------
# 4. Fondos tecnológicos
# ---------------------------------------------------------------------------
if [ "$FORCE" -eq 1 ] || [ ! -f "$DIR/wallpapers/amui-grid-3840x2160.png" ]; then
  python3 "$DIR/build_amui_wallpapers.py"
fi

# ---------------------------------------------------------------------------
# 5. Aplicar al escritorio actual
# ---------------------------------------------------------------------------
if [ "$APPLY" -eq 1 ]; then
  case "${XDG_CURRENT_DESKTOP:-}" in
    *Cinnamon*|*X-Cinnamon*)
      "$DIR/apply_cinnamon.sh"
      ;;
    *XFCE*)
      "$DIR/apply_xfce.sh"
      ;;
    *GNOME*)
      gsettings set org.gnome.desktop.interface gtk-theme AMUI
      gsettings set org.gnome.desktop.interface icon-theme AMUI-Icons
      gsettings set org.gnome.desktop.interface font-name 'Montserrat 10'
      gsettings set org.gnome.desktop.interface color-scheme prefer-dark
      echo "AMUI aplicado a GTK/GNOME."
      ;;
    *)
      echo "Escritorio no reconocido. Tema instalado en ~/.themes/AMUI."
      ;;
  esac
  echo "Si algo no se refresca, cierra sesión y vuelve a entrar."
fi
