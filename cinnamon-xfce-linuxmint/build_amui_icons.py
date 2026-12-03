#!/usr/bin/env python3
"""
AMUI Icons · Qogir redondeado + paleta amdev
============================================
Parte de Qogir (https://github.com/vinceliuice/Qogir-icon-theme, GPL-3+),
lo copia a AMUI-Icons y:

  1. Redondea los rectángulos grandes de cada SVG (esquinas más suaves).
  2. Lleva los tonos azul/cian/violeta al rojo AMUI (#e31837 / #ff4d6d).
  3. Sustituye las carpetas por una carpeta AMUI propia, más redondeada,
     con glifo blanco para Descargas, Documentos, Música, Imágenes, Vídeo…

Uso:
  python3 build_amui_icons.py            # ~/.local/share/icons/Qogir -> AMUI-Icons
  python3 build_amui_icons.py --base RUTA --dest RUTA
"""

from __future__ import annotations

import argparse
import colorsys
import os
import re
import shutil
import subprocess
from pathlib import Path

DEST_DEFAULT = Path.home() / ".local/share/icons/AMUI-Icons"
BASE_DEFAULT = Path.home() / ".local/share/icons/Qogir"

ACCENT = "#e31837"
ACCENT_2 = "#ff4d6d"
ACCENT_DARK = "#c21530"
BORDER = "#7d0f20"

# ---------------------------------------------------------------------------
# 1. Recoloreado HSV: azul/cian/violeta -> rojo AMUI
# ---------------------------------------------------------------------------
HEX_RE = re.compile(r"#([0-9a-fA-F]{3,8})\b")


def map_hex(match: re.Match[str]) -> str:
    raw = match.group(1)
    alpha = ""
    if len(raw) == 3:
        r, g, b = (int(c * 2, 16) for c in raw)
    elif len(raw) == 4:
        r, g, b = (int(c * 2, 16) for c in raw[:3])
        alpha = raw[3] * 2
    elif len(raw) in (6, 8):
        r, g, b = (int(raw[i:i + 2], 16) for i in (0, 2, 4))
        if len(raw) == 8:
            alpha = raw[6:8]
    else:
        return match.group(0)

    hue, sat, val = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
    deg = hue * 360
    if sat < 0.10 or not (150 <= deg <= 330):
        return match.group(0)

    new_hue = 348 if deg < 255 else 342
    new_sat = min(1.0, max(sat, 0.58))
    nr, ng, nb = colorsys.hsv_to_rgb(new_hue / 360, new_sat, val)
    out = f"#{round(nr * 255):02x}{round(ng * 255):02x}{round(nb * 255):02x}"
    return out + alpha


# ---------------------------------------------------------------------------
# 2. Redondeo de rectángulos
# ---------------------------------------------------------------------------
RECT_RE = re.compile(r"<rect\b[^>]*?/?>", re.IGNORECASE)
ATTR_RE = re.compile(r'([\w:-]+)\s*=\s*"([^"]*)"')


def parse_len(value: str | None, default: float = 0.0) -> float:
    if not value:
        return default
    m = re.match(r"\s*(-?[\d.]+)", value)
    return float(m.group(1)) if m else default


def round_rects(svg: str, canvas: float) -> str:
    def repl(match: re.Match[str]) -> str:
        tag = match.group(0)
        attrs = {k: v for k, v in ATTR_RE.findall(tag)}
        w = parse_len(attrs.get("width"))
        h = parse_len(attrs.get("height"))
        if w <= 0 or h <= 0:
            return tag
        rx = parse_len(attrs.get("rx"), parse_len(attrs.get("ry")))
        big = w >= canvas * 0.45 and h >= canvas * 0.45
        if big:
            radius = min(w, h) * 0.22
        elif rx > 0:
            radius = min(rx * 1.9, min(w, h) * 0.34)
        else:
            return tag
        radius = round(radius, 3)
        # Limpia rx/ry previos y añade los nuevos.
        cleaned = re.sub(r'\s(?:rx|ry)\s*=\s*"[^"]*"', "", tag)
        insert = f' rx="{radius}" ry="{radius}"'
        if cleaned.rstrip().endswith("/>"):
            body = cleaned.rstrip()[:-2].rstrip()
            return f"{body}{insert}/>"
        return f"{cleaned[:-1].rstrip()}{insert}>"

    return RECT_RE.sub(repl, svg)


def icon_canvas(svg: str) -> float:
    root = svg[: svg.find(">") + 1]
    attrs = dict(ATTR_RE.findall(root))
    w = parse_len(attrs.get("width"), 0)
    h = parse_len(attrs.get("height"), 0)
    if w and h:
        return max(w, h)
    vb = attrs.get("viewBox", "") or attrs.get("viewbox", "")
    nums = re.findall(r"-?[\d.]+", vb)
    if len(nums) == 4:
        return max(float(nums[2]), float(nums[3]))
    return 32.0


# ---------------------------------------------------------------------------
# 3. Carpetas AMUI personalizadas
# ---------------------------------------------------------------------------
GLYPHS = {
    "download": '<path d="M16 21V10m0 11-4.5-4.5M16 21l4.5-4.5M10 25h12" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity=".92"/>',
    "document": '<g fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round" opacity=".9"><path d="M11 10.5h10M11 14h10M11 17.5h7"/><path d="M18.5 21.5h5v3h-5z" stroke-linejoin="round"/></g>',
    "music": '<g fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" opacity=".92"><path d="M13 22V11l8-1.5v10"/><circle cx="11.5" cy="22" r="2.2" fill="#fff" stroke="none"/><circle cx="19.5" cy="20" r="2.2" fill="#fff" stroke="none"/></g>',
    "picture": '<g opacity=".92"><rect x="10" y="10.5" width="12" height="12" rx="2" fill="none" stroke="#fff" stroke-width="1.6"/><circle cx="13.7" cy="14.2" r="1.3" fill="#fff"/><path d="M10.5 20.5l3.5-4 2.6 2.8 2.2-2.2 2.7 3.4" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></g>',
    "video": '<path d="M13.5 11.5v9l7.5-4.5z" fill="#fff" opacity=".92"/>',
    "home": '<path d="M11 21v-5.5L16 11l5 4.5V21h-3.2v-4h-3.6v4z" fill="#fff" opacity=".92"/>',
    "templates": '<g fill="#fff" opacity=".9"><rect x="10.5" y="10.5" width="4.5" height="4.5" rx="1"/><rect x="17" y="10.5" width="4.5" height="4.5" rx="1"/><rect x="10.5" y="17" width="4.5" height="4.5" rx="1"/><rect x="17" y="17" width="4.5" height="4.5" rx="1"/></g>',
    "public": '<g fill="none" stroke="#fff" stroke-width="1.6" opacity=".9"><circle cx="16" cy="16" r="5.5"/><path d="M10.5 16h11M16 10.5c2 1.6 2 9.4 0 11-2-1.6-2-9.4 0-11z"/></g>',
    "star": '<path d="M16 10.6l1.7 3.5 3.8.5-2.8 2.7.7 3.8-3.4-1.8-3.4 1.8.7-3.8-2.8-2.7 3.8-.5z" fill="#fff" opacity=".92"/>',
    "system": '<g fill="none" stroke="#fff" stroke-width="1.6" opacity=".9"><circle cx="16" cy="16" r="2.4"/><path d="M16 10.5v2M16 19.5v2M10.5 16h2M19.5 16h2M12.1 12.1l1.4 1.4M18.5 18.5l1.4 1.4M19.9 12.1l-1.4 1.4M13.5 18.5l-1.4 1.4"/></g>',
}

FOLDER_KEYS = [
    ("download", ("download",)),
    ("document", ("document", "documents")),
    ("music", ("music", "audio")),
    ("picture", ("picture", "pictures", "image", "images", "photos")),
    ("video", ("video", "videos")),
    ("templates", ("template", "templates")),
    ("public", ("public", "shared")),
    ("star", ("favorite", "favorites", "bookmark", "recent")),
    ("system", ("system", "root", "trash", "network")),
    ("home", ("home", "user-home", "desktop", "user-desktop")),
]


def folder_svg(size: float, glyph: str | None) -> str:
    g = GLYPHS.get(glyph or "", "")
    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="{size:g}" height="{size:g}" viewBox="0 0 32 32">
<defs>
<linearGradient id="amui-folder" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="{ACCENT_2}"/><stop offset=".55" stop-color="{ACCENT}"/><stop offset="1" stop-color="{ACCENT_DARK}"/>
</linearGradient>
<linearGradient id="amui-tab" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="{ACCENT}"/><stop offset="1" stop-color="{ACCENT_DARK}"/>
</linearGradient>
</defs>
<path d="M3.2 7.2h6.9c.7 0 1.35.31 1.79.85l1.06 1.3h15.9A3.15 3.15 0 0 1 32 12.5v12.4a3.1 3.1 0 0 1-3.1 3.1H3.1A3.1 3.1 0 0 1 0 24.9V10.3a3.1 3.1 0 0 1 3.2-3.1z" fill="url(#amui-tab)"/>
<rect x="2.1" y="9.2" width="27.8" height="20.1" rx="4.1" fill="url(#amui-folder)" stroke="{BORDER}" stroke-width=".55"/>
<rect x="4.3" y="11.2" width="23.4" height="1.3" rx=".65" fill="#fff" opacity=".22"/>
{g}
</svg>
'''


def folder_glyph(name: str) -> str | None:
    lower = name.lower()
    for glyph, keys in FOLDER_KEYS:
        if any(k in lower for k in keys):
            return glyph
    return None


# ---------------------------------------------------------------------------
# 4. Copia, materialización de enlaces externos y procesado
# ---------------------------------------------------------------------------
def materialize_external_symlinks(root: Path) -> int:
    root_r = root.resolve()
    changed = 0
    for path in list(root.rglob("*")):
        if not path.is_symlink():
            continue
        try:
            target = path.resolve(strict=True)
        except (OSError, RuntimeError):
            path.unlink(missing_ok=True)
            continue
        if root_r not in target.parents and target != root_r:
            data = target.read_bytes()
            path.unlink()
            path.write_bytes(data)
            changed += 1
    return changed


def process_svgs(root: Path) -> tuple[int, int, int]:
    processed = recolored = rounded = 0
    real_seen: set[Path] = set()

    # Primero las carpetas personalizadas: sustituyen al SVG original.
    for folder in ("16", "22", "24", "32", "48", "96", "128", "scalable"):
        base = root / folder
        if not base.is_dir():
            continue
        for sub in ("places", "apps"):
            dirpath = base / sub
            if not dirpath.is_dir():
                continue
            for svg in dirpath.glob("*.svg"):
                lower = svg.name.lower()
                if any(skip in lower for skip in ("open", "new", "drag", "accept", "loading")):
                    continue
                is_folder = "folder" in lower or lower.startswith(("user-home", "user-desktop"))
                if not is_folder:
                    continue
                glyph = folder_glyph(svg.name)
                size = 32 if folder == "scalable" else int(folder)
                if svg.is_symlink():
                    svg.unlink()
                svg.write_text(folder_svg(size, glyph), encoding="utf-8")
                processed += 1

    for svg in root.rglob("*.svg"):
        if svg.is_symlink():
            continue
        try:
            real = svg.resolve()
        except OSError:
            continue
        if real in real_seen:
            continue
        real_seen.add(real)
        try:
            text = svg.read_text(encoding="utf-8", errors="ignore")
        except OSError:
            continue
        new = HEX_RE.sub(map_hex, text)
        new = round_rects(new, icon_canvas(new))
        processed += 1
        if new != text:
            if HEX_RE.search(text) and new.count(ACCENT) + new.count(ACCENT_2):
                recolored += 1
            rounded += 1
            svg.write_text(new, encoding="utf-8")
    return processed, recolored, rounded


def write_index(root: Path) -> None:
    old = (root / "index.theme").read_text(encoding="utf-8", errors="ignore")
    lines = []
    for line in old.splitlines():
        if line.startswith("Name="):
            lines.append("Name=AMUI-Icons")
        elif line.startswith("Comment="):
            lines.append("Comment=AMUI · Qogir redondeado, paleta amdev (#e31837 / #ff4d6d)")
        elif line.startswith("Inherits="):
            lines.append("Inherits=hicolor")
        elif line.startswith("Example="):
            lines.append("Example=folder")
        else:
            lines.append(line)
    (root / "index.theme").write_text("\n".join(lines) + "\n", encoding="utf-8")
    for name in ("cursor.theme",):
        p = root / name
        if p.exists():
            p.unlink()


def build(base: Path, dest: Path) -> None:
    if not base.exists():
        raise SystemExit(f"No existe la base Qogir: {base}")
    if dest.exists():
        shutil.rmtree(dest)
    print(f"· copiando {base} -> {dest} …")
    shutil.copytree(
        base, dest, symlinks=True,
        ignore=shutil.ignore_patterns("cursors", "cursors_scalable", "icon-theme.cache"),
    )
    ext = materialize_external_symlinks(dest)
    print(f"· enlaces externos materializados: {ext}")
    processed, recolored, rounded = process_svgs(dest)
    print(f"· SVG procesados: {processed} · recoloreados: {recolored} · redondeados: {rounded}")
    write_index(dest)
    cache = shutil.which("gtk-update-icon-cache")
    if cache:
        subprocess.run([cache, "-f", "-t", str(dest)], check=False,
                       stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    print(f"Tema de iconos listo en: {dest}")


def main() -> None:
    parser = argparse.ArgumentParser(description="Genera AMUI-Icons a partir de Qogir")
    parser.add_argument("--base", type=Path, default=BASE_DEFAULT)
    parser.add_argument("--dest", type=Path, default=DEST_DEFAULT)
    args = parser.parse_args()
    build(args.base, args.dest)


if __name__ == "__main__":
    main()
