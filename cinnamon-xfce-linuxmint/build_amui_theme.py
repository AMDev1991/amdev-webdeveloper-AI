#!/usr/bin/env python3
"""
AMUI Desktop Theme · generador
================================
Traduce los tokens de amui/ (amui.css) a un tema de escritorio completo:

  cinnamon/    -> shell de Cinnamon (panel, menús, notificaciones, overview)
  gtk-3.0/     -> aplicaciones GTK3 (Xfce, Cinnamon, MATE…)
  gtk-2.0/     -> aplicaciones GTK2 antiguas
  gtk-4.0/     -> aplicaciones GTK4
  libadwaita-* -> aplicaciones GNOME/libadwaita
  metacity-1/  -> decoración de ventanas de Cinnamon (Mutter)
  xfwm4/       -> decoración de ventanas de Xfce

Las bases son los temas de Linux Mint (GPL-3+), adaptados a la paleta AMUI:
#050505 / #121212 / #1a1a1a / #ffffff / #a0a0a0 / #e31837 / #ff4d6d / #22c55e

Uso:
  python3 build_amui_theme.py          # genera ./AMUI
  python3 build_amui_theme.py --apply  # genera e instala en ~/.themes/AMUI
"""

from __future__ import annotations

import argparse
import re
import shutil
import sys
from pathlib import Path

from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
OUT = HERE / "AMUI"
SRC = Path("/usr/share/themes/Mint-L-Dark")

# ---------------------------------------------------------------------------
# Tokens AMUI (espejo de amui.css)
# ---------------------------------------------------------------------------
BG = "#050505"
SURFACE = "#121212"
SURFACE_2 = "#1a1a1a"
FG = "#ffffff"
MUTED = "#a0a0a0"
ACCENT = "#e31837"
ACCENT_2 = "#ff4d6d"
ACCENT_DARK = "#c21530"
SUCCESS = "#22c55e"
ERROR = "#ff6b6b"
BORDER = "rgba(255,255,255,0.10)"

# Colores del tema Mint -> tokens AMUI.
# Los grises se resuelven con una rampa (ver grey()) y estos son los
# "de marca": verde de acento, rojo de error, naranja de aviso y azul de enlace.
BRAND = {
    # acento verde de Mint -> rojo AMUI
    "#92b372": ACCENT, "#8fa876": ACCENT_2, "#76905b": ACCENT_DARK,
    "#85a06a": ACCENT_DARK, "#81976a": ACCENT_DARK, "#99b082": ACCENT_2,
    "#c5d7b4": "#ff9db0", "#c7d4bb": "#ffb3c1", "#cdd8c1": "#ffc2cd",
    "#d2dcc8": "#ffd0d8", "#dde5d6": "#ffe0e5", "#dfe9d5": "#ffd9df",
    "#e9eee4": "#ffe8ec", "#eef2ea": "#fff0f3", "#f4f6f1": "#fff5f7",
    "#b5c1a8": "#ff9db0", "#bccbad": "#ffa8b8", "#c2d0b4": "#ffb8c5",
    # verde de "éxito" de GTK -> verde AMUI
    "#6db442": SUCCESS, "#88c663": "#4ade80", "#73d216": SUCCESS,
    "#568f34": "#16a34a",
    # rojo de error -> rojo de error AMUI (distinto del acento)
    "#f04a50": ERROR, "#fc4138": ERROR, "#ec1b22": ERROR,
    "#f4797e": ERROR, "#ff4d4d": ERROR, "#ff6666": ERROR,
    "#d7787d": "#ff9ba6", "#cc575d": "#e05560",
    "#b1413b": "#c2183a", "#aa3a34": "#b01533", "#be3841": "#d81b3f",
    # avisos -> acento 2
    "#f27835": ACCENT_2, "#fbeaa0": ACCENT_2,
    "#a45b33": ACCENT_DARK, "#ab6239": ACCENT_DARK,
    # azul de enlace -> acento AMUI
    "#5294e2": ACCENT_2, "#55c1ec": ACCENT_2, "#7eafe9": ACCENT_2,
    # gris azulado -> gris neutro
    "#262932": SURFACE_2, "#2f343f": "#202020", "#454c5c": "#2a2a2a",
    "#5c616c": "#5a5a5a", "#666a74": "#666666", "#90939b": MUTED,
    "#c4c7cc": "#c8c8c8",
}


def grey(hex_color: str) -> str:
    """Rampa de grises: Mint (gris frío) -> AMUI (negro profundo)."""
    h = hex_color.lstrip("#")
    if len(h) == 3:
        h = "".join(c * 2 for c in h)
    if len(h) not in (6, 8):
        return hex_color
    r, g, b = int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16)
    light = max(r, g, b)
    if light <= 16:
        return BG
    if light <= 48:
        return SURFACE
    if light <= 80:
        return SURFACE_2
    if light <= 110:
        return "#2a2a2a"
    if light <= 140:
        return "#5a5a5a"
    if light <= 200:
        return MUTED
    if light <= 235:
        return "#e0e0e0"
    return FG


def amui_color(match: re.Match[str]) -> str:
    original = match.group(0)
    h = original.lower()
    if h in BRAND:
        return BRAND[h]
    if len(h) == 4:
        h = "#" + "".join(c * 2 for c in h[1:])
        if h in BRAND:
            return BRAND[h]
    return grey(h)


def recolor(text: str) -> str:
    text = re.sub(r"#[0-9a-fA-F]{3,8}\b", amui_color, text)
    # Algunas hojas de estilo usan rgba() con el verde de Mint.
    for old, new in (
        ("146, 179, 114", "227, 24, 55"),
        ("143, 168, 118", "255, 77, 109"),
        ("118, 144, 91", "194, 21, 48"),
        ("109, 173, 66", "34, 197, 94"),
    ):
        text = text.replace(old, new)
    return text


def tint_asset(src: Path, dst: Path) -> None:
    """Copia un asset y teñimos los píxeles de acento verde/azul a rojo AMUI."""
    dst.parent.mkdir(parents=True, exist_ok=True)
    if src.suffix.lower() not in (".png", ".svg"):
        shutil.copy2(src, dst)
        return
    if src.suffix.lower() == ".svg":
        dst.write_text(recolor(src.read_text(errors="ignore")), encoding="utf-8")
        return
    try:
        im = Image.open(src).convert("RGBA")
        px = im.load()
        for y in range(im.height):
            for x in range(im.width):
                r, g, b, a = px[x, y]
                if a == 0:
                    continue
                mx, mn = max(r, g, b), min(r, g, b)
                if mx - mn < 24:  # gris: se deja (ya es neutro)
                    continue
                if g > r and g > b:  # verde de acento
                    f = mx / 255
                    base = ACCENT if f < 0.72 else ACCENT_2
                    br = int(base[1:3], 16)
                    bg_ = int(base[3:5], 16)
                    bb = int(base[5:7], 16)
                    px[x, y] = (int(br * f), int(bg_ * f), int(bb * f), a)
                elif b > r and b > g:  # azul de enlace
                    px[x, y] = (255, 77, 109, a)
                elif r > g and r > b and g > 70:  # rojo "error" claro
                    px[x, y] = (255, 107, 107, a)
        im.save(dst)
    except Exception as exc:  # si un asset es extraño, copia tal cual
        print(f"  ! no se pudo teñir {src.name}: {exc}", file=sys.stderr)
        shutil.copy2(src, dst)


def copy_tree(src: Path, dst: Path, css: bool = False, tint: bool = True) -> None:
    if not src.exists():
        print(f"  ! falta {src}", file=sys.stderr)
        return
    for path in src.rglob("*"):
        rel = path.relative_to(src)
        target = dst / rel
        if path.is_dir():
            target.mkdir(parents=True, exist_ok=True)
        elif path.suffix.lower() in (".css", ".rc", ".xml", ".theme") or css:
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_text(recolor(path.read_text(errors="ignore")), encoding="utf-8")
        elif tint:
            tint_asset(path, target)
        else:
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(path, target)


# ---------------------------------------------------------------------------
# Extras CSS: identidad AMUI encima de la base
# ---------------------------------------------------------------------------
CINNAMON_EXTRA = """

/* ==========================================================================
   AMUI · capa de identidad sobre la base (tokens de amui.css)
   bg #050505 · surface #121212 · surface-2 #1a1a1a · accent #e31837
   ========================================================================== */

#panel {
  background-color: rgba(5, 5, 5, 0.92);
  border-bottom: 1px solid rgba(255, 255, 255, 0.10);
}

#panel .panel-button,
#panel .panel-button:active,
#panel .panel-button:checked {
  border-radius: 5px;
  transition-duration: 180ms;
}

#panel .panel-button:hover,
#panel .panel-button:checked {
  background-color: rgba(227, 24, 55, 0.20);
  box-shadow: inset 0 -2px 0 #e31837;
}

#panel .panel-button:active {
  background-color: rgba(227, 24, 55, 0.35);
}

#panel .panel-status-indicators-box .system-status-icon,
#panel .panel-status-menu-box .system-status-icon {
  color: #a0a0a0;
}

.popup-menu-boxpointer,
.cinnamon-popup-box {
  background-color: #121212;
  border: 1px solid rgba(255, 255, 255, 0.10);
  border-radius: 10px;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.5);
}

.popup-menu-content { padding: 8px; }

.popup-menu-item,
.popup-menu-item:ltr,
.popup-menu-item:rtl {
  border-radius: 5px;
  padding: 6px 10px;
  transition-duration: 120ms;
}

.popup-menu-item:hover,
.popup-menu-item:active {
  background-color: rgba(227, 24, 55, 0.22);
  color: #ffffff;
}

.popup-menu-item:checked {
  background-color: #e31837;
  color: #ffffff;
}

.popup-sub-menu {
  background-color: #1a1a1a;
  border-radius: 10px;
}

.popup-separator-menu-item {
  -gradient-height: 1px;
  -gradient-start: rgba(255, 255, 255, 0.10);
  -gradient-end: rgba(255, 255, 255, 0.10);
  -margin-horizontal: 8px;
  height: 1px;
}

#menu-search-entry,
#appmenu-search-entry {
  background-color: #1a1a1a;
  border: 1px solid rgba(255, 255, 255, 0.10);
  border-radius: 5px;
  color: #ffffff;
  padding: 8px;
  selection-background-color: #e31837;
  selected-color: #ffffff;
}

#menu-search-entry:focus,
#appmenu-search-entry:focus {
  border-color: #ff4d6d;
  box-shadow: 0 0 0 3px rgba(227, 24, 55, 0.18);
}

.menu-favorites-box,
.menu-applications-inner-box,
.menu-applications-outer-box {
  background-color: #121212;
  border: 1px solid rgba(255, 255, 255, 0.10);
  border-radius: 10px;
}

.menu-application-button-selected,
.menu-category-button-selected,
.menu-favorites-button:hover {
  background-color: rgba(227, 24, 55, 0.25);
  border-radius: 5px;
}

.menu-selected-app-title { color: #ffffff; font-weight: bold; }
.menu-selected-app-description { color: #a0a0a0; }

.notification,
#notification {
  background-color: #121212;
  border-width: 1px;
  border-color: rgba(255, 255, 255, 0.10);
  border-left-width: 4px;
  border-left-color: #e31837;
  border-radius: 10px;
  box-shadow: 0 10px 25px rgba(227, 24, 55, 0.30);
}

.notification-button,
.notification-icon-button,
.modal-dialog-button {
  background-color: #1a1a1a;
  border: 1px solid rgba(255, 255, 255, 0.10);
  border-radius: 5px;
  color: #ffffff;
}

.notification-button:hover,
.notification-icon-button:hover,
.modal-dialog-button:hover {
  background-color: rgba(227, 24, 55, 0.25);
  border-color: #e31837;
}

.modal-dialog-button:default,
.notification-button:default {
  background-color: #e31837;
  border-color: #ff4d6d;
  color: #ffffff;
}

.modal-dialog {
  background-color: rgba(5, 5, 5, 0.92);
  border: 1px solid rgba(255, 255, 255, 0.10);
  border-radius: 20px;
}

#overview {
  background-color: rgba(5, 5, 5, 0.90);
}

.workspace-overview-background-shade {
  background-color: rgba(5, 5, 5, 0.85);
}

.workspace-thumbnail,
.workspace-thumbnails {
  background-color: #121212;
  border: 1px solid rgba(255, 255, 255, 0.10);
  border-radius: 10px;
}

.workspace-thumbnail-selected,
.workspace-thumbnail:active {
  border: 2px solid #e31837;
}

.workspace-add-button {
  background-color: #1a1a1a;
  border: 1px dashed rgba(255, 255, 255, 0.20);
  border-radius: 10px;
}

.workspace-button {
  background-color: #121212;
  border: 1px solid rgba(255, 255, 255, 0.10);
  color: #a0a0a0;
  border-radius: 5px;
}

.workspace-button:outlined,
.workspace-button:checked {
  background-color: #e31837;
  color: #ffffff;
}

.tile-preview,
.tile-hud {
  background-color: rgba(227, 24, 55, 0.25);
  border: 2px solid #e31837;
  border-radius: 10px;
}

StScrollBar StBin#trough { background-color: rgba(255, 255, 255, 0.06); border-radius: 8px; }
StScrollBar StButton#vhandle,
StScrollBar StButton#hhandle { background-color: #a0a0a0; border-radius: 5px; }
StScrollBar StButton#vhandle:hover,
StScrollBar StButton#hhandle:hover { background-color: #e31837; }

.separator {
  -gradient-start: rgba(255, 255, 255, 0.10);
  -gradient-end: rgba(255, 255, 255, 0.10);
}
"""

GTK_EXTRA = """

/* AMUI · botones, campos y selección con la paleta amdev */
button,
button:checked {
  border-radius: 5px;
  box-shadow: none;
  transition: background-color 180ms ease, border-color 180ms ease;
}

button:hover { border-color: #e31837; }
button:active,
button:checked { background-color: rgba(227, 24, 55, 0.35); }

button.suggested-action {
  background-color: #e31837;
  color: #ffffff;
  border-color: #ff4d6d;
}
button.suggested-action:hover { background-color: #ff4d6d; }

entry,
combo entry,
spinbutton entry {
  border-radius: 5px;
  background-color: #1a1a1a;
  border-color: rgba(255, 255, 255, 0.10);
}
entry:focus,
combo entry:focus { border-color: #ff4d6d; box-shadow: inset 0 0 0 1px rgba(227, 24, 55, 0.35); }

:selected,
.view:selected,
label selection,
textview text:selected {
  background-color: #e31837;
  color: #ffffff;
}

notebook > header > tabs > tab:checked {
  background-color: #1a1a1a;
  box-shadow: inset 0 2px 0 #e31837;
}

popover.background,
menu,
tooltip {
  border-radius: 10px;
  border: 1px solid rgba(255, 255, 255, 0.10);
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.5);
}

progressbar progress,
scale fill,
scale slider:active {
  background-color: #e31837;
}

checkbutton:checked,
radiobutton:checked { -gtk-icon-source: none; }

/* ==========================================================================
   Xfce 4.18 · panel, Whisker Menu, Thunar, terminal y notificaciones
   ========================================================================== */

.xfce4-panel.panel {
  background-color: rgba(5, 5, 5, 0.94);
  border-bottom: 1px solid rgba(255, 255, 255, 0.10);
  color: #ffffff;
}

.xfce4-panel.panel frame > border { border-color: rgba(255, 255, 255, 0.10); }

.xfce4-panel.panel button {
  background-color: transparent;
  border: 0;
  border-radius: 5px;
  color: #ffffff;
  transition: background-color 180ms ease, box-shadow 180ms ease;
}

.xfce4-panel.panel button:hover {
  background-color: rgba(227, 24, 55, 0.22);
  box-shadow: inset 0 -2px 0 #e31837;
}

.xfce4-panel.panel button:active,
.xfce4-panel.panel button:checked {
  background-color: rgba(227, 24, 55, 0.36);
  color: #ffffff;
  box-shadow: inset 0 -2px 0 #e31837;
}

.xfce4-panel.panel label,
.xfce4-panel.panel .clock label {
  color: #ffffff;
  font-weight: 600;
}

.xfce4-panel .tasklist button:checked {
  background-color: rgba(227, 24, 55, 0.28);
  box-shadow: inset 0 -2px 0 #e31837;
}

.xfce4-panel menu,
.xfce4-panel .menu,
menu {
  background-color: #121212;
  border: 1px solid rgba(255, 255, 255, 0.10);
  border-radius: 10px;
  padding: 6px;
  color: #ffffff;
}

menu menuitem,
.xfce4-panel menu menuitem {
  border-radius: 5px;
  padding: 6px 10px;
  color: #ffffff;
}

menu menuitem:hover,
.xfce4-panel menu menuitem:hover {
  background-color: rgba(227, 24, 55, 0.26);
  color: #ffffff;
}

menu menuitem:disabled { color: #5a5a5a; }

#whiskermenu-window {
  background-color: #121212;
  border: 1px solid rgba(255, 255, 255, 0.10);
  border-radius: 10px;
  color: #ffffff;
}

#whiskermenu-window entry {
  background-color: #1a1a1a;
  border: 1px solid rgba(255, 255, 255, 0.10);
  border-radius: 5px;
  color: #ffffff;
}

#whiskermenu-window entry:focus {
  border-color: #ff4d6d;
  box-shadow: 0 0 0 3px rgba(227, 24, 55, 0.18);
}

#whiskermenu-window .view:selected,
#whiskermenu-window treeview:selected,
#whiskermenu-window button:checked {
  background-color: rgba(227, 24, 55, 0.30);
  color: #ffffff;
  border-radius: 5px;
}

#whiskermenu-window button {
  border-radius: 5px;
  color: #ffffff;
}

#whiskermenu-window button:hover {
  background-color: rgba(227, 24, 55, 0.22);
}

#whiskermenu-window separator {
  background-color: rgba(255, 255, 255, 0.10);
}

.thunar .sidebar,
.thunar .sidebar .view {
  background-color: #0d0d0d;
  color: #ffffff;
}

.thunar .sidebar .view:selected,
.thunar .view:selected {
  background-color: #e31837;
  color: #ffffff;
}

.thunar toolbar,
.thunar .toolbar {
  background-color: #121212;
  border-bottom: 1px solid rgba(255, 255, 255, 0.10);
}

.thunar .location-bar,
.thunar entry {
  background-color: #1a1a1a;
  border-radius: 5px;
}

.thunar .standard-view .view {
  background-color: #0a0a0a;
  color: #ffffff;
}

.xfce4-terminal,
.xfce4-terminal .terminal-screen,
VteTerminal {
  background-color: #050505;
  color: #ffffff;
}

#XfceNotifyWindow,
#XfceNotifyWindow .notification {
  background-color: #121212;
  border-width: 1px;
  border-color: rgba(255, 255, 255, 0.10);
  border-left-width: 4px;
  border-left-color: #e31837;
  border-radius: 10px;
  color: #ffffff;
  box-shadow: 0 10px 25px rgba(227, 24, 55, 0.30);
}

#XfceNotifyWindow button {
  background-color: #1a1a1a;
  border: 1px solid rgba(255, 255, 255, 0.10);
  border-radius: 5px;
  color: #ffffff;
}

#XfceNotifyWindow button:hover {
  background-color: rgba(227, 24, 55, 0.26);
  border-color: #e31837;
}

.xfce4-dict,
.xfce4-screenshooter,
.xfce4-settings-manager {
  background-color: #121212;
  color: #ffffff;
}
"""

GTK4_EXTRA = """/* AMUI para GTK4/libadwaita.
   GTK4 no permite temas globales completos: esto se aplica donde el
   toolkit lo acepta; el resto se controla con libadwaita-1.5/1.7. */

@define-color am-bg #050505;
@define-color am-surface #121212;
@define-color am-surface-2 #1a1a1a;
@define-color am-fg #ffffff;
@define-color am-muted #a0a0a0;
@define-color am-accent #e31837;
@define-color am-accent-2 #ff4d6d;
@define-color am-success #22c55e;

button { border-radius: 5px; }
entry { border-radius: 5px; }
"""


# ---------------------------------------------------------------------------
# Decoración de ventanas para xfwm4 (PNG generados, sin dependencias)
# ---------------------------------------------------------------------------
def rgba_img(w: int, h: int) -> Image.Image:
    return Image.new("RGBA", (w, h), (0, 0, 0, 0))


def title_tile(active: bool, shaded: bool = False) -> Image.Image:
    im = rgba_img(28, 30)
    d = ImageDraw.Draw(im)
    bg = "#101010" if shaded else (SURFACE if active else "#0d0d0d")
    d.rectangle([0, 0, 27, 29], fill=bg)
    d.rectangle([0, 0, 27, 1], fill=ACCENT if active else "#3a3a3a")
    d.line([(0, 29), (27, 29)], fill="#000000")
    return im


def corner(active: bool, left: bool, shaded: bool = False) -> Image.Image:
    im = rgba_img(8, 30)
    d = ImageDraw.Draw(im)
    bg = "#101010" if shaded else (SURFACE if active else "#0d0d0d")
    if left:
        d.rounded_rectangle([0, 0, 15, 45], radius=8, fill=bg)
    else:
        d.rounded_rectangle([-8, 0, 7, 45], radius=8, fill=bg)
    d.rectangle([0, 28, 7, 29], fill="#000000")
    accent = ACCENT if active else "#3a3a3a"
    d.rectangle([3 if left else 0, 0, 7, 1], fill=accent)
    return im


def edge(vertical: bool, active: bool) -> Image.Image:
    im = rgba_img(2, 16) if vertical else rgba_img(16, 2)
    d = ImageDraw.Draw(im)
    color = "#1a1a1a" if active else "#0d0d0d"
    d.rectangle([0, 0, im.width - 1, im.height - 1], fill=color, outline="#000000")
    return im


def button_img(kind: str, state: str, active: bool = True) -> Image.Image:
    """kind: close|hide|maximize|menu|shade|stick · state: active|inactive|prelight|pressed"""
    size = 26
    im = rgba_img(size, size)
    d = ImageDraw.Draw(im)
    if state == "prelight":
        d.rounded_rectangle([1, 1, size - 2, size - 2], radius=5, fill=ACCENT)
        glyph = FG
    elif state == "pressed":
        d.rounded_rectangle([1, 1, size - 2, size - 2], radius=5, fill=ACCENT_DARK)
        glyph = FG
    elif state == "active":
        d.rounded_rectangle([2, 2, size - 3, size - 3], radius=5, fill="#1a1a1a")
        glyph = MUTED
    else:
        glyph = "#5a5a5a"

    cx, cy = size // 2, size // 2
    w = 2
    if kind == "close":
        d.line([(cx - 5, cy - 5), (cx + 5, cy + 5)], fill=glyph, width=w)
        d.line([(cx + 5, cy - 5), (cx - 5, cy + 5)], fill=glyph, width=w)
    elif kind == "hide":
        d.line([(cx - 6, cy + 2), (cx + 6, cy + 2)], fill=glyph, width=w)
    elif kind == "maximize":
        d.rectangle([cx - 6, cy - 6, cx + 6, cy + 5], outline=glyph, width=w)
        d.line([(cx - 6, cy - 6), (cx + 6, cy - 6)], fill=glyph, width=w)
    elif kind == "menu":
        for dy in (-4, 0, 4):
            d.line([(cx - 6, cy + dy), (cx + 6, cy + dy)], fill=glyph, width=w)
    elif kind == "shade":
        d.polygon([(cx - 5, cy + 4), (cx + 5, cy + 4), (cx, cy - 5)], fill=glyph)
    elif kind == "stick":
        d.ellipse([cx - 4, cy - 6, cx + 4, cy + 2], outline=glyph, width=w)
        d.line([(cx, cy + 2), (cx, cy + 6)], fill=glyph, width=w)
    return im


def build_xfwm4(root: Path) -> None:
    d = root / "xfwm4"
    d.mkdir(parents=True, exist_ok=True)

    for active in (True, False):
        suffix = "active" if active else "inactive"
        for i in range(1, 6):
            title_tile(active).save(d / f"title-{i}-{suffix}.png")
        title_tile(active, shaded=True).save(d / "title-1-active-shaded.png")
        corner(active, True).save(d / f"top-left-{suffix}.png")
        corner(active, False).save(d / f"top-right-{suffix}.png")
        corner(active, True, True).save(d / "top-left-active-shaded.png")
        corner(active, False, True).save(d / "top-right-active-shaded.png")
        edge(False, active).save(d / f"bottom-{suffix}.png")
        edge(True, active).save(d / f"left-{suffix}.png")
        edge(True, active).save(d / f"right-{suffix}.png")
        for corner_name, left in (("bottom-left", True), ("bottom-right", False)):
            im = rgba_img(8, 8)
            dr = ImageDraw.Draw(im)
            dr.rounded_rectangle(
                [0, 0, 15, 15] if left else [-8, 0, 7, 15],
                radius=8, fill=SURFACE if active else "#0d0d0d",
            )
            im.save(d / f"{corner_name}-{suffix}.png")

    for kind in ("close", "hide", "maximize", "menu", "shade", "stick"):
        button_img(kind, "active").save(d / f"{kind}-active.png")
        button_img(kind, "inactive", False).save(d / f"{kind}-inactive.png")
        button_img(kind, "prelight").save(d / f"{kind}-prelight.png")
        button_img(kind, "pressed").save(d / f"{kind}-pressed.png")

    (d / "themerc").write_text(
        """# AMUI window decorations for xfwm4
button_layout=O|HMC
button_offset=2
button_spacing=-1

full_width_title=true
title_horizontal_offset=0
title_vertical_offset_active=1
title_vertical_offset_inactive=1
title_shadow_active=false
title_shadow_inactive=false

active_text_color=#ffffff
active_text_shadow_color=#000000
inactive_text_color=#a0a0a0
inactive_text_shadow_color=#000000

shadow_delta_height=2
shadow_delta_width=0
shadow_delta_x=0
shadow_delta_y=-4
shadow_opacity=46
show_popup_shadow=true
show_app_icon=true
""",
        encoding="utf-8",
    )


def thumbnail(path: Path) -> None:
    """Miniatura AMUI: panel negro, acento rojo y tarjetas grises."""
    im = Image.new("RGB", (180, 120), BG)
    d = ImageDraw.Draw(im)
    d.rectangle([0, 0, 179, 16], fill="#101010")
    d.rectangle([0, 15, 179, 16], fill=ACCENT)
    d.ellipse([6, 4, 14, 12], fill=ACCENT)
    for x in (24, 38, 52):
        d.rectangle([x, 6, x + 8, 10], fill="#5a5a5a")
    d.rounded_rectangle([14, 28, 110, 106], radius=6, fill=SURFACE,
                        outline="#2a2a2a", width=1)
    d.rectangle([14, 28, 110, 31], fill=ACCENT)
    d.rectangle([24, 40, 86, 45], fill="#ffffff")
    d.rectangle([24, 53, 100, 57], fill="#5a5a5a")
    d.rounded_rectangle([24, 68, 76, 84], radius=4, fill=ACCENT)
    d.rounded_rectangle([120, 28, 168, 66], radius=6, fill=SURFACE_2,
                        outline="#2a2a2a", width=1)
    d.rounded_rectangle([120, 74, 168, 106], radius=6, fill=SURFACE_2,
                        outline="#2a2a2a", width=1)
    d.line([(128, 90), (160, 90)], fill=ACCENT, width=2)
    path.parent.mkdir(parents=True, exist_ok=True)
    im.save(path)


def write_text(path: Path, text: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text, encoding="utf-8")


def build() -> None:
    if OUT.exists():
        shutil.rmtree(OUT)
    OUT.mkdir(parents=True)

    # --- Cinnamon ----------------------------------------------------------
    (OUT / "cinnamon").mkdir()
    src_cinn = SRC / "cinnamon" / "cinnamon.css"
    if src_cinn.exists():
        css = recolor(src_cinn.read_text(encoding="utf-8")) + CINNAMON_EXTRA
        write_text(OUT / "cinnamon" / "cinnamon.css", css)
    else:
        write_text(OUT / "cinnamon" / "cinnamon.css", CINNAMON_EXTRA)
    thumbnail(OUT / "cinnamon" / "thumbnail.png")

    # --- GTK3 --------------------------------------------------------------
    if (SRC / "gtk-3.0").exists():
        copy_tree(SRC / "gtk-3.0", OUT / "gtk-3.0")
        for name in ("gtk.css", "gtk-dark.css"):
            css_path = OUT / "gtk-3.0" / name
            if css_path.exists():
                css_path.write_text(
                    recolor(css_path.read_text(encoding="utf-8")) + GTK_EXTRA,
                    encoding="utf-8",
                )
    thumbnail(OUT / "gtk-3.0" / "thumbnail.png")

    # --- GTK2 --------------------------------------------------------------
    copy_tree(SRC / "gtk-2.0", OUT / "gtk-2.0")

    # --- GTK4 / libadwaita -------------------------------------------------
    write_text(OUT / "gtk-4.0" / "gtk.css", GTK4_EXTRA)
    for version in ("1.5", "1.7"):
        copy_tree(SRC / f"libadwaita-{version}", OUT / f"libadwaita-{version}")

    # --- Metacity (Cinnamon) ----------------------------------------------
    copy_tree(SRC / "metacity-1", OUT / "metacity-1")
    thumbnail(OUT / "metacity-1" / "thumbnail.png")

    # --- xfwm4 (Xfce) ------------------------------------------------------
    build_xfwm4(OUT)
    thumbnail(OUT / "xfwm4" / "thumbnail.png")

    # --- Metadatos ---------------------------------------------------------
    write_text(
        OUT / "index.theme",
        """[Desktop Entry]
Type=X-GNOME-Metatheme
Name=AMUI
Comment=AMUI · estilo amdev (negro, rojo y blanco) para Cinnamon, GTK y Xfce
Encoding=UTF-8

[X-GNOME-Metatheme]
GtkTheme=AMUI
MetacityTheme=AMUI
IconTheme=Papirus-Dark
ButtonLayout=O|HMC
""",
    )
    write_text(
        OUT / "metadata.json",
        """{
  "name": "AMUI",
  "description": "Estilo amdev basado en amui.css: #050505, #121212, #1a1a1a, #ffffff, #e31837, #ff4d6d, #22c55e",
  "author": "amdev",
  "version": "1.0"
}
""",
    )
    write_text(
        OUT / "AMUI.css",
        """/* Tokens AMUI · referencia para Cinnamon/GTK.
   Cinnamon no soporta var(), por eso el tema usa los valores literales. */
@define-color am-bg #050505;
@define-color am-surface #121212;
@define-color am-surface-2 #1a1a1a;
@define-color am-fg #ffffff;
@define-color am-muted #a0a0a0;
@define-color am-accent #e31837;
@define-color am-accent-2 #ff4d6d;
@define-color am-success #22c55e;
""",
    )
    print(f"Tema generado en: {OUT}")


def apply_theme() -> None:
    installed = Path.home() / ".themes" / "AMUI"
    if installed.exists():
        shutil.rmtree(installed)
    installed.parent.mkdir(parents=True, exist_ok=True)
    shutil.copytree(OUT, installed)
    print(f"Instalado en: {installed}")
    # La sesión Xfce actual se puede cambiar sin root; Cinnamon se aplica
    # desde el panel si está instalado.
    import subprocess

    for cmd in (
        ["xfconf-query", "-c", "xsettings", "-p", "/Net/ThemeName", "-s", "AMUI"],
        ["xfconf-query", "-c", "xfwm4", "-p", "/general/theme", "-s", "AMUI"],
    ):
        try:
            subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL)
            print("  aplicado:", " ".join(cmd[4:]))
        except Exception as exc:
            print(f"  no se pudo aplicar {cmd[4]}: {exc}", file=sys.stderr)

    try:  # preferencia dark para GTK4/libadwaita
        subprocess.run(
            ["gsettings", "set", "org.gnome.desktop.interface",
             "color-scheme", "prefer-dark"],
            check=True, stdout=subprocess.DEVNULL,
        )
        print("  aplicado: color-scheme prefer-dark")
    except Exception as exc:
        print(f"  no se pudo aplicar color-scheme: {exc}", file=sys.stderr)


def main() -> None:
    parser = argparse.ArgumentParser(description="Genera el tema de escritorio AMUI")
    parser.add_argument("--apply", action="store_true",
                        help="instala en ~/.themes/AMUI y lo aplica a Xfce")
    args = parser.parse_args()
    build()
    if args.apply:
        apply_theme()


if __name__ == "__main__":
    main()
