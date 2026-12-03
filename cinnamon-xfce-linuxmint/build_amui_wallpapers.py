#!/usr/bin/env python3
"""
AMUI Wallpapers · fondos tecnológicos con la paleta de amui.css
==============================================================
Genera 4 variantes (grid, circuit, waves, carbon) en las resoluciones
habituales y las instala en ~/.local/share/backgrounds/amui.

  python3 build_amui_wallpapers.py            # genera e instala
  python3 build_amui_wallpapers.py --no-install
"""

from __future__ import annotations

import argparse
import math
import random
import shutil
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

HERE = Path(__file__).resolve().parent
OUT = HERE / "wallpapers"
INSTALL = Path.home() / ".local" / "share" / "backgrounds" / "amui"

BG = (5, 5, 5)
SURFACE = (18, 18, 18)
SURFACE_2 = (26, 26, 26)
ACCENT = (227, 24, 55)
ACCENT_2 = (255, 77, 109)
ACCENT_DARK = (194, 21, 48)
WHITE = (255, 255, 255)
MUTED = (160, 160, 160)
SUCCESS = (34, 197, 94)

FONT_CANDIDATES = [
    Path.home() / ".local/share/fonts/Montserrat/Montserrat-Bold.ttf",
    Path.home() / ".local/share/fonts/Montserrat/Montserrat-SemiBold.ttf",
    Path("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"),
]

RESOLUTIONS = [(3840, 2160), (2560, 1440), (1920, 1080), (1360, 768)]


# ---------------------------------------------------------------------------
# Utilidades de dibujo
# ---------------------------------------------------------------------------
def vertical_gradient(size: tuple[int, int], top: tuple[int, int, int],
                      bottom: tuple[int, int, int]) -> Image.Image:
    w, h = size
    im = Image.new("RGB", (1, h))
    px = im.load()
    for y in range(h):
        f = y / max(h - 1, 1)
        px[0, y] = tuple(round(top[i] + (bottom[i] - top[i]) * f) for i in range(3))
    return im.resize(size)


def glow_layer(size: tuple[int, int], center: tuple[float, float],
               radius: float, color: tuple[int, int, int], alpha: int,
               blur: float) -> Image.Image:
    w, h = size
    layer = Image.new("RGBA", size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    cx, cy = center
    for i in range(6, 0, -1):
        r = radius * i / 6
        a = int(alpha * (1 - i / 7) ** 1.6)
        d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(*color, a))
    return layer.filter(ImageFilter.GaussianBlur(blur))


def vignette(size: tuple[int, int], strength: float = 0.62) -> Image.Image:
    w, h = size
    grad = Image.radial_gradient("L").resize((w, h), Image.LANCZOS)
    mask = grad.point(lambda v: int(v * strength))
    layer = Image.new("RGBA", size, (0, 0, 0, 0))
    layer.putalpha(mask)
    return layer


def add_grain(im: Image.Image, amount: int = 6) -> Image.Image:
    w, h = im.size
    noise = Image.effect_noise((max(w // 4, 1), max(h // 4, 1)), amount)
    noise = noise.convert("L").resize((w, h), Image.BILINEAR)
    grain = Image.merge("RGBA", (noise, noise, noise, noise.point(lambda v: 26)))
    return Image.alpha_composite(im.convert("RGBA"), grain).convert("RGB")


def font(size: int, bold: bool = True) -> ImageFont.FreeTypeFont:
    for path in FONT_CANDIDATES:
        if path.exists():
            try:
                return ImageFont.truetype(str(path), size)
            except Exception:
                continue
    return ImageFont.load_default()


def draw_brand(im: Image.Image, label: str = "amdev", tag: str = "AMUI") -> None:
    """Marca discreta abajo a la derecha."""
    w, h = im.size
    layer = Image.new("RGBA", im.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    size = max(18, round(w * 0.014))
    f = font(size)
    margin = round(w * 0.036)
    text = label
    bbox = d.textbbox((0, 0), text, font=f)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
    x = w - margin - tw
    y = h - margin - th
    d.rounded_rectangle(
        [x - round(size * 0.75), y - round(size * 0.45),
         x + tw + round(size * 0.75), y + th + round(size * 0.55)],
        radius=round(size * 0.55), fill=(5, 5, 5, 120),
    )
    d.text((x, y - bbox[1]), text, font=f, fill=(255, 255, 255, 165))
    # punto rojo
    r = max(3, round(size * 0.13))
    d.ellipse([x - round(size * 0.62), y + th // 2 - r,
               x - round(size * 0.62) + 2 * r, y + th // 2 + r], fill=(*ACCENT, 235))
    tiny = font(max(9, round(size * 0.42)))
    tbbox = d.textbbox((0, 0), tag, font=tiny)
    d.text((x + tw - (tbbox[2] - tbbox[0]), y + th + round(size * 0.18)),
           tag, font=tiny, fill=(227, 24, 55, 190))
    im.alpha_composite(layer)


def save_all(im: Image.Image, name: str) -> list[Path]:
    OUT.mkdir(parents=True, exist_ok=True)
    paths = []
    for w, h in RESOLUTIONS:
        target = im.resize((w, h), Image.LANCZOS)
        path = OUT / f"{name}-{w}x{h}.png"
        target.save(path, optimize=True)
        paths.append(path)
    # Una versión "universal" 4K con el nombre corto para el selector.
    (OUT / f"{name}.png").write_bytes((OUT / f"{name}-3840x2160.png").read_bytes())
    return paths


# ---------------------------------------------------------------------------
# Variante 1 · rejilla en perspectiva
# ---------------------------------------------------------------------------
def wallpaper_grid(size: tuple[int, int]) -> Image.Image:
    w, h = size
    rng = random.Random(7)
    base = vertical_gradient(size, (5, 6, 8), (5, 5, 5)).convert("RGBA")

    base = Image.alpha_composite(
        base,
        glow_layer(size, (w * 0.70, h * 0.28), w * 0.52, ACCENT, 92, w * 0.015),
    )
    base = Image.alpha_composite(
        base,
        glow_layer(size, (w * 0.12, h * 0.88), w * 0.38, ACCENT_DARK, 60, w * 0.02),
    )

    horizon = h * 0.60
    vx, vy = w * 0.5, horizon

    # Anillo/sol tecnológico en el horizonte
    ring = Image.new("RGBA", size, (0, 0, 0, 0))
    rd = ImageDraw.Draw(ring)
    rr = h * 0.19
    for i, a in ((1.0, 70), (1.06, 30), (1.14, 14)):
        rd.ellipse([vx - rr * i, vy - rr * i, vx + rr * i, vy + rr * i],
                   outline=(*ACCENT, a), width=max(1, round(w * 0.0007)))
    base = Image.alpha_composite(base, ring.filter(ImageFilter.GaussianBlur(w * 0.0015)))
    base = Image.alpha_composite(base, ring)

    grid = Image.new("RGBA", size, (0, 0, 0, 0))
    d = ImageDraw.Draw(grid)
    lw = max(1, round(w * 0.00055))

    # Líneas verticales que convergen en el punto de fuga
    bottom = h * 1.02
    for i in range(-18, 19):
        xb = vx + i * (w * 0.115)
        d.line([(vx, vy), (xb, bottom)], fill=(*ACCENT, 46), width=lw)

    # Líneas horizontales con espaciado exponencial
    steps = 26
    for i in range(1, steps + 1):
        t = (i / steps) ** 2.35
        y = vy + (h * 0.44) * t
        a = int(28 + 95 * t)
        d.line([(0, y), (w, y)], fill=(*ACCENT, a), width=lw)

    # Reflejo del sol sobre la rejilla
    for i in range(14):
        t = i / 14
        y = vy + (h - vy) * (t ** 1.7)
        a = int(120 * (1 - t) ** 2)
        d.line([(vx - w * 0.10 * (1 - t), y), (vx + w * 0.10 * (1 - t), y)],
               fill=(*ACCENT_2, a), width=max(2, lw * 2))

    grid_glow = grid.filter(ImageFilter.GaussianBlur(w * 0.0035))
    base = Image.alpha_composite(base, grid_glow)
    base = Image.alpha_composite(base, grid)

    # Partículas sobre el horizonte
    spark = Image.new("RGBA", size, (0, 0, 0, 0))
    sd = ImageDraw.Draw(spark)
    for _ in range(150):
        x = rng.uniform(0, w)
        y = rng.uniform(0, horizon * 0.96)
        r = rng.uniform(w * 0.0004, w * 0.0016)
        col = rng.choice([ACCENT_2, ACCENT, WHITE, MUTED])
        a = rng.randint(40, 170)
        sd.ellipse([x - r, y - r, x + r, y + r], fill=(*col, a))
    base = Image.alpha_composite(base, spark.filter(ImageFilter.GaussianBlur(w * 0.0012)))
    base = Image.alpha_composite(base, spark)

    base = Image.alpha_composite(base, vignette(size, 0.62))
    out = add_grain(base.convert("RGB"), 5).convert("RGBA")
    draw_brand(out)
    return out.convert("RGB")


# ---------------------------------------------------------------------------
# Variante 2 · circuito / PCB
# ---------------------------------------------------------------------------
def wallpaper_circuit(size: tuple[int, int]) -> Image.Image:
    w, h = size
    rng = random.Random(21)
    base = vertical_gradient(size, (4, 4, 4), (7, 7, 7)).convert("RGBA")
    base = Image.alpha_composite(
        base, glow_layer(size, (w * 0.30, h * 0.35), w * 0.48, ACCENT, 80, w * 0.02)
    )
    base = Image.alpha_composite(
        base, glow_layer(size, (w * 0.82, h * 0.78), w * 0.35, ACCENT_DARK, 55, w * 0.02)
    )

    # Matriz de puntos
    dots = Image.new("RGBA", size, (0, 0, 0, 0))
    dd = ImageDraw.Draw(dots)
    step = max(12, round(w / 64))
    r = max(1, round(w * 0.0007))
    for y in range(step // 2, h, step):
        for x in range(step // 2, w, step):
            dd.ellipse([x - r, y - r, x + r, y + r], fill=(255, 255, 255, 18))
    base = Image.alpha_composite(base, dots)

    traces = Image.new("RGBA", size, (0, 0, 0, 0))
    td = ImageDraw.Draw(traces)
    nodes: list[tuple[float, float, int]] = []
    lw = max(1, round(w * 0.00075))

    def snap(v: float) -> float:
        return round(v / step) * step

    for _ in range(38):
        x, y = snap(rng.uniform(0, w)), snap(rng.uniform(0, h))
        angle = rng.choice([0, 45, 90, 135, 180, 225, 270, 315])
        length = rng.randint(3, 9)
        points = [(x, y)]
        for _ in range(length):
            dist = step * rng.randint(2, 6)
            rad = math.radians(angle)
            x += math.cos(rad) * dist
            y += math.sin(rad) * dist
            points.append((snap(x), snap(y)))
            angle += rng.choice([-45, 0, 0, 45])
        alpha = rng.randint(45, 110)
        td.line(points, fill=(*ACCENT, alpha), width=lw, joint="curve")
        ex, ey = points[-1]
        nodes.append((ex, ey, rng.randint(70, 160)))

    for x, y, a in nodes:
        rr = max(2, round(w * 0.0016))
        td.ellipse([x - rr, y - rr, x + rr, y + rr], fill=(*ACCENT_2, a))
        td.ellipse([x - rr * 3.4, y - rr * 3.4, x + rr * 3.4, y + rr * 3.4],
                   outline=(*ACCENT, a // 3), width=lw)

    base = Image.alpha_composite(base, traces.filter(ImageFilter.GaussianBlur(w * 0.003)))
    base = Image.alpha_composite(base, traces)

    # Chip central con el monograma
    cw, ch = w * 0.115, w * 0.115
    cx, cy = w * 0.5, h * 0.47
    chip = Image.new("RGBA", size, (0, 0, 0, 0))
    cd = ImageDraw.Draw(chip)
    cd.rounded_rectangle([cx - cw / 2, cy - ch / 2, cx + cw / 2, cy + ch / 2],
                         radius=w * 0.014, fill=(10, 10, 10, 210),
                         outline=(*ACCENT, 120), width=max(1, round(w * 0.0008)))
    pad = w * 0.012
    for i in range(8):
        off = -cw / 2 + pad + i * (cw - 2 * pad) / 7
        for sign in (-1, 1):
            cd.line([(cx + off, cy + sign * ch / 2), (cx + off, cy + sign * (ch / 2 + w * 0.012))],
                    fill=(*ACCENT, 70), width=lw)
            cd.line([(cx + sign * cw / 2, cy + off), (cx + sign * (cw / 2 + w * 0.012), cy + off)],
                    fill=(*ACCENT, 70), width=lw)
    f = font(round(cw * 0.30))
    label = "AM"
    bb = cd.textbbox((0, 0), label, font=f)
    cd.text((cx - (bb[2] - bb[0]) / 2 - bb[0], cy - (bb[3] - bb[1]) / 2 - bb[1]),
            label, font=f, fill=(255, 255, 255, 220))
    base = Image.alpha_composite(base, chip.filter(ImageFilter.GaussianBlur(w * 0.004)))
    base = Image.alpha_composite(base, chip)

    base = Image.alpha_composite(base, vignette(size, 0.66))
    out = add_grain(base.convert("RGB"), 5).convert("RGBA")
    draw_brand(out)
    return out.convert("RGB")


# ---------------------------------------------------------------------------
# Variante 3 · ondas de luz
# ---------------------------------------------------------------------------
def wallpaper_waves(size: tuple[int, int]) -> Image.Image:
    w, h = size
    base = vertical_gradient(size, (6, 6, 8), (5, 5, 5)).convert("RGBA")
    base = Image.alpha_composite(
        base, glow_layer(size, (w * 0.75, h * 0.20), w * 0.55, ACCENT, 78, w * 0.02)
    )
    base = Image.alpha_composite(
        base, glow_layer(size, (w * 0.18, h * 0.72), w * 0.42, ACCENT_2, 42, w * 0.02)
    )

    # Retícula tenue
    dots = Image.new("RGBA", size, (0, 0, 0, 0))
    dd = ImageDraw.Draw(dots)
    step = max(14, round(w / 72))
    r = max(1, round(w * 0.0006))
    for y in range(step // 2, h, step):
        for x in range(step // 2, w, step):
            dd.ellipse([x - r, y - r, x + r, y + r], fill=(255, 255, 255, 14))
    base = Image.alpha_composite(base, dots)

    waves = Image.new("RGBA", size, (0, 0, 0, 0))
    wd = ImageDraw.Draw(waves)
    lw = max(2, round(w * 0.0011))
    fills = Image.new("RGBA", size, (0, 0, 0, 0))
    fd = ImageDraw.Draw(fills)

    for idx in range(7):
        color = ACCENT if idx % 2 == 0 else ACCENT_2
        base_y = h * (0.58 + idx * 0.055)
        amp = h * (0.03 + 0.012 * idx)
        freq = 0.9 + idx * 0.18
        phase = idx * 0.9
        pts = []
        for x in range(0, w + 1, max(2, w // 420)):
            y = base_y + math.sin((x / w) * math.pi * 2 * freq + phase) * amp
            pts.append((x, y))
        alpha = 130 - idx * 12
        wd.line(pts, fill=(*color, max(alpha, 40)), width=lw, joint="curve")
        if idx == 0:
            poly = pts + [(w, h), (0, h)]
            fd.polygon(poly, fill=(*ACCENT, 16))

    base = Image.alpha_composite(base, waves.filter(ImageFilter.GaussianBlur(w * 0.004)))
    base = Image.alpha_composite(base, waves)
    base = Image.alpha_composite(base, fills)

    # Destellos
    spark = Image.new("RGBA", size, (0, 0, 0, 0))
    sd = ImageDraw.Draw(spark)
    rng = random.Random(5)
    for _ in range(90):
        x, y = rng.uniform(0, w), rng.uniform(h * 0.2, h * 0.95)
        rr = rng.uniform(w * 0.0004, w * 0.0013)
        sd.ellipse([x - rr, y - rr, x + rr, y + rr],
                   fill=(*rng.choice([WHITE, ACCENT_2, ACCENT]), rng.randint(35, 130)))
    base = Image.alpha_composite(base, spark.filter(ImageFilter.GaussianBlur(w * 0.0012)))
    base = Image.alpha_composite(base, spark)

    base = Image.alpha_composite(base, vignette(size, 0.64))
    out = add_grain(base.convert("RGB"), 5).convert("RGBA")
    draw_brand(out)
    return out.convert("RGB")


# ---------------------------------------------------------------------------
# Variante 4 · fibra de carbono con costuras
# ---------------------------------------------------------------------------
def wallpaper_carbon(size: tuple[int, int]) -> Image.Image:
    w, h = size
    base = vertical_gradient(size, (8, 8, 8), (4, 4, 4)).convert("RGBA")
    base = Image.alpha_composite(
        base, glow_layer(size, (w * 0.85, h * 0.12), w * 0.42, ACCENT, 55, w * 0.02)
    )

    tile = max(14, round(w / 90))
    pattern = Image.new("RGBA", size, (0, 0, 0, 0))
    pd = ImageDraw.Draw(pattern)
    for y in range(-tile, h + tile, tile * 2):
        for x in range(-tile, w + tile, tile * 2):
            pd.polygon([(x, y), (x + tile, y - tile), (x + 2 * tile, y),
                        (x + tile, y + tile)], fill=(255, 255, 255, 9))
    base = Image.alpha_composite(base, pattern)

    seams = Image.new("RGBA", size, (0, 0, 0, 0))
    sd = ImageDraw.Draw(seams)
    lw = max(1, round(w * 0.0006))
    for i in range(1, 5):
        x = w * i / 5
        sd.line([(x, 0), (x, h)], fill=(*ACCENT, 30), width=lw)
        sd.line([(x - lw * 2, 0), (x - lw * 2, h)], fill=(0, 0, 0, 90), width=lw)
    for i in range(1, 4):
        y = h * i / 4
        sd.line([(0, y), (w, y)], fill=(*ACCENT, 18), width=lw)
    base = Image.alpha_composite(base, seams)

    # Tarjeta/panel tecnológico con borde luminoso
    pw, ph = w * 0.46, h * 0.30
    px, py = w * 0.50 - pw / 2, h * 0.50 - ph / 2
    card = Image.new("RGBA", size, (0, 0, 0, 0))
    cd = ImageDraw.Draw(card)
    cd.rounded_rectangle([px, py, px + pw, py + ph], radius=w * 0.012,
                         fill=(10, 10, 10, 120), outline=(*ACCENT, 90),
                         width=max(1, round(w * 0.0008)))
    cd.line([(px + w * 0.02, py + h * 0.05), (px + w * 0.10, py + h * 0.05)],
            fill=(*ACCENT_2, 180), width=max(2, lw * 3))
    for i in range(3):
        yy = py + ph * 0.45 + i * h * 0.045
        cd.line([(px + w * 0.03, yy), (px + pw * (0.35 + 0.2 * i), yy)],
                fill=(255, 255, 255, 40 - i * 8), width=lw)
    base = Image.alpha_composite(base, card.filter(ImageFilter.GaussianBlur(w * 0.004)))
    base = Image.alpha_composite(base, card)

    base = Image.alpha_composite(base, vignette(size, 0.72))
    out = add_grain(base.convert("RGB"), 8).convert("RGBA")
    draw_brand(out)
    return out.convert("RGB")


# ---------------------------------------------------------------------------
def build(install: bool = True) -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    variants = {
        "amui-grid": wallpaper_grid,
        "amui-circuit": wallpaper_circuit,
        "amui-waves": wallpaper_waves,
        "amui-carbon": wallpaper_carbon,
    }
    for name, fn in variants.items():
        print(f"· generando {name}…")
        im = fn(RESOLUTIONS[0])
        save_all(im, name)
    print(f"Fondos generados en: {OUT}")

    if install:
        INSTALL.mkdir(parents=True, exist_ok=True)
        for path in OUT.glob("*.png"):
            shutil.copy2(path, INSTALL / path.name)
        print(f"Instalados en: {INSTALL}")


def main() -> None:
    parser = argparse.ArgumentParser(description="Genera los fondos AMUI")
    parser.add_argument("--no-install", action="store_true")
    args = parser.parse_args()
    build(install=not args.no_install)


if __name__ == "__main__":
    main()
