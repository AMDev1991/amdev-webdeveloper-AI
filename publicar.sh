#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"

if ! command -v git >/dev/null 2>&1; then
  echo "Necesitas instalar Git primero: https://git-scm.com/downloads"
  exit 1
fi

read -r -p "Usuario de GitHub: " GH_USER
read -r -p "Nombre del repo [amdev]: " GH_REPO
GH_REPO="${GH_REPO:-amdev}"

read -r -p "Email de contacto [hola@amdev.dev]: " CONTACT_EMAIL
CONTACT_EMAIL="${CONTACT_EMAIL:-hola@amdev.dev}"

read -r -p "WhatsApp solo dígitos, sin + [53XXXXXXXX]: " WHATSAPP
WHATSAPP="${WHATSAPP:-53XXXXXXXX}"

read -r -p "Usuario final de LinkedIn [TU-PERFIL]: " LINKEDIN_USER
LINKEDIN_USER="${LINKEDIN_USER:-TU-PERFIL}"

read -r -p "Usuario de GitHub/Instagram [$GH_USER]: " SOCIAL_USER
SOCIAL_USER="${SOCIAL_USER:-$GH_USER}"

SITE_URL="https://${GH_USER}.github.io/${GH_REPO}/"

python3 - "$SITE_URL" "$CONTACT_EMAIL" "$WHATSAPP" "$LINKEDIN_USER" "$SOCIAL_USER" <<'PY'
import sys
from pathlib import Path

site_url, email, whatsapp, linkedin, social = sys.argv[1:]
path = Path("index.html")
text = path.read_text(encoding="utf-8")

replacements = {
    "https://TU-DOMINIO/": site_url,
    "https://TU-DOMINIO/assets/hero.webp": f"{site_url}assets/hero.webp",
    "hola@amdev.dev": email,
    "53XXXXXXXX": whatsapp,
    "TU-PERFIL": linkedin,
    "TU-USUARIO": social,
}

for old, new in replacements.items():
    text = text.replace(old, new)

path.write_text(text, encoding="utf-8")
print("Enlaces actualizados para:", site_url)
PY

echo
echo "Inicializando repositorio..."
git init -b main
git add .
git commit -m "amdev: sitio web + IA listo para GitHub Pages"
git remote remove origin 2>/dev/null || true
git remote add origin "https://github.com/${GH_USER}/${GH_REPO}.git"
git push -u origin main

echo
echo "════════════════════════════════════════════════"
echo "Código subido."
echo "Ahora en GitHub:"
echo "  1. Crea el repo '${GH_REPO}' si aún no existe (público, sin README)."
echo "  2. Settings → Pages."
echo "  3. Source: Deploy from a branch."
echo "  4. Branch: main / (root)."
echo "  5. Guarda y espera 1-2 min."
echo
echo "URL final: ${SITE_URL}"
echo "════════════════════════════════════════════════"
