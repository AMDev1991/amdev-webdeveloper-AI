#!/usr/bin/env bash
# AMUI · instala Cinnamon completo junto a Xfce y aplica el estilo AMUI.
# Requiere tu contraseña de administrador (apt). No elimina Xfce.
set -euo pipefail

DIR="$(cd "$(dirname "$0")" && pwd)"

if ! command -v cinnamon >/dev/null 2>&1; then
  echo "· Instalando Cinnamon (se pedirá tu contraseña)…"
  sudo apt-get update
  sudo apt-get install -y cinnamon cinnamon-l10n nemo nemo-fileroller \
    xdg-desktop-portal-xapp xapp-symbolic-icons
else
  echo "· Cinnamon ya está instalado."
fi

"$DIR/apply_cinnamon.sh"

cat <<'EOF'

Listo. Para entrar en Cinnamon:
  1. Cierra sesión.
  2. En la pantalla de acceso, pulsa el icono de sesión (arriba/derecha)
     y elige "Cinnamon".
  3. Vuelve a iniciar sesión.

Xfce sigue instalado; puedes alternar cuando quieras.
EOF
