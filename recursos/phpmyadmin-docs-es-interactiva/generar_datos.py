#!/usr/bin/env python3
"""Descarga la documentación oficial de phpMyAdmin en español y genera docs-data.js.

Fuente: https://docs.phpmyadmin.net/es/latest/ (documentación oficial traducida).
El resultado es totalmente offline: la app interactiva lee docs-data.js.
"""
from __future__ import annotations

import json
import re
import urllib.parse
from pathlib import Path

import requests
from bs4 import BeautifulSoup

BASE = "https://docs.phpmyadmin.net/es/latest/"
OUT = Path(__file__).resolve().parent
PAGES = [
    "index", "intro", "require", "setup", "config", "user", "settings",
    "two_factor", "transformations", "bookmarks", "privileges", "relations",
    "charts", "import_export", "themes", "other", "faq", "developers",
    "security", "vendors", "copyright", "credits", "glossary", "genindex",
]


def clean_url(url: str) -> str:
    return urllib.parse.unquote(url).strip()


def build_nav(index_soup: BeautifulSoup) -> list[dict]:
    wrapper = index_soup.select_one(".toctree-wrapper")
    nav = []
    if not wrapper:
        return nav
    for li in wrapper.find_all("li", class_="toctree-l1", recursive=True):
        # Solo los li de primer nivel directo del primer UL
        a = li.find("a", class_="reference internal", recursive=False)
        if not a:
            continue
        href = clean_url(a.get("href", ""))
        page = href.split("#")[0].replace(".html", "") or "index"
        children = []
        for sub in li.find_all("li", class_="toctree-l2"):
            sa = sub.find("a", class_="reference internal")
            if not sa:
                continue
            shref = clean_url(sa.get("href", ""))
            parts = shref.split("#")
            spage = parts[0].replace(".html", "") or page
            anchor = parts[1] if len(parts) > 1 else ""
            children.append({
                "title": sa.get_text(" ", strip=True),
                "page": spage,
                "anchor": anchor,
            })
        nav.append({
            "title": a.get_text(" ", strip=True),
            "page": page,
            "children": children,
        })
    # Evitar duplicados por li anidados
    seen, unique = set(), []
    for item in nav:
        if item["page"] not in seen:
            seen.add(item["page"])
            unique.append(item)
    return unique


def page_title(main: BeautifulSoup, fallback: str) -> str:
    h = main.find(["h1", "h2"])
    if not h:
        return fallback
    text = h.get_text(" ", strip=True).replace("¶", "").strip()
    return re.sub(r"\s+", " ", text) or fallback


def process_page(name: str, soup: BeautifulSoup, images: set[str]) -> dict:
    main = soup.select_one('div[role="main"]') or soup.select_one(".document")
    if main is None:
        raise RuntimeError(f"No se encontró el contenido de {name}")

    # Enlaces internos de Sphinx -> rutas de la app; externos -> pestaña nueva
    for a in main.find_all("a", href=True):
        href = clean_url(a["href"])
        if href.startswith("mailto:"):
            a["target"] = "_blank"
            continue
        if href.startswith("http://") or href.startswith("https://") or href.startswith("//"):
            a["target"] = "_blank"
            a["rel"] = "noopener noreferrer"
            continue
        if href.startswith("#"):
            a["href"] = f"#/{name}/{href[1:]}"
            continue
        path, _, anchor = href.partition("#")
        target = path.replace(".html", "") or name
        a["href"] = f"#/{target}/{anchor}" if anchor else f"#/{target}"
        a["class"] = list(a.get("class") or []) + ["nav-link"]

    # Imágenes: se guardan localmente en images/
    for img in main.find_all("img", src=True):
        src = clean_url(img["src"])
        filename = src.split("/")[-1]
        images.add(filename)
        img["src"] = f"images/{filename}"
        img["loading"] = "lazy"

    # Quitar el símbolo de ancla permanente de los títulos
    for a in main.select("a.headerlink"):
        a.decompose()

    # Índice de encabezados de la página
    toc = []
    for h in main.find_all(["h1", "h2", "h3", "h4"]):
        title = re.sub(r"\s+", " ", h.get_text(" ", strip=True)).replace("¶", "").strip()
        holder = h if h.get("id") else (h.parent if h.parent and h.parent.get("id") else None)
        anchor = holder.get("id", "") if holder else ""
        if not anchor:
            anchor = "sec-" + re.sub(r"[^a-z0-9]+", "-", title.lower()).strip("-")
            h["id"] = anchor
        if not any(t["anchor"] == anchor for t in toc):
            toc.append({"title": title, "anchor": anchor, "level": int(h.name[1])})

    text = re.sub(r"\s+", " ", main.get_text(" ", strip=True))
    return {
        "title": page_title(main, name),
        "html": str(main),
        "text": text,
        "toc": toc,
        "source": BASE + name + ".html",
    }


def main() -> None:
    session = requests.Session()
    session.headers["User-Agent"] = "Mozilla/5.0 (compatible; DocsInteractivos/1.0)"

    print("Descargando índice en español…")
    index_soup = BeautifulSoup(session.get(BASE + "index.html", timeout=60).text, "html.parser")
    nav = build_nav(index_soup)

    data = {
        "meta": {
            "source": BASE,
            "version": "Documentación oficial de phpMyAdmin (español, rama latest)",
            "generated": "auto",
        },
        "nav": nav,
        "pages": {},
    }

    images: set[str] = set()
    for name in PAGES:
        print(f"  · {name}.html")
        resp = session.get(BASE + name + ".html", timeout=90)
        resp.raise_for_status()
        soup = BeautifulSoup(resp.text, "html.parser")
        data["pages"][name] = process_page(name, soup, images)

    (OUT / "images").mkdir(exist_ok=True)
    for filename in sorted(images):
        resp = session.get(BASE + "_images/" + filename, timeout=60)
        if resp.ok:
            (OUT / "images" / filename).write_bytes(resp.content)
    print(f"  · {len(images)} imágenes descargadas")

    js = "window.PMA_DOCS = " + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";\n"
    (OUT / "docs-data.js").write_text(js, encoding="utf-8")
    print(f"Listo: docs-data.js ({len(js)/1024/1024:.2f} MB), {len(data['pages'])} páginas")


if __name__ == "__main__":
    main()
