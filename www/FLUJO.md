# Flujo de portales en `www/`

Mapa de enlaces antes del push. Todo se sirve desde `https://amdev1991.github.io/amdev-webdeveloper-AI/www/`.

## Jerarquía

```
amdev/index.html  (web principal, ../index.html desde www/)
└── www/index.html (portal GASO, entry point de ventas)
    ├── www/wdevai.html  (portal wdevAI)
    │   └── www/wdevai/index.html (IDE real, copia local)
    ├── www/finora.html  (portal Finora)
    │   ├── www/finora/index.html (sitio completo)
    │   └── www/finora/demo/index.html (demo PWA)
    ├── www/amui.html    (portal AMUI)
    │   ├── www/amui/index.html (guía y tienda AMUI)
    │   ├── www/amui/plantilla.html (plantilla base)
    │   ├── www/amui/modelo-negocio.html (modelo y precios)
    │   └── www/amui/legal/ + plantillas/ (recursos)
    ├── ../suit/index.html (presentaciones de la suite)
    └── https://github.com/AMDev1991 (perfil GitHub de amdev)

Cada portal vuelve a www/index.html, a ../suit/index.html y a GitHub en nav y footer.

Además, el flujo se cierra desde fuera de `www/`:

- `amdev/index.html`: tarjetas AMUI, GASO, wdevAI y Finora enlazan a sus portales en `www/`.
- `amdev/suit/index.html`: diapositiva final con enlaces a los cuatro portales, email, WhatsApp y GitHub.

```

## Reglas aplicadas

- `www/index.html` es el portal principal de GASO; `www/www.html` se conserva como respaldo histórico.
- AMUI se sirve desde `www/amui/` para que los CSS/JS funcionen al publicar; `../amui/` no existe en el repo publicado.
- Los cuatro portales usan las clases reales de AMUI (`btn`, `card`, `grid`, `container`, `section`, `badge`, `callout`, `table`, `price-card`, `route`, `promo-ticker`).
- Enlaces absolutos solo para GitHub, WhatsApp, email y canonical; el resto son relativos.
- wdevAI y Finora tienen demo real local; GASO queda como demo/CTA por email porque necesita PHP + MySQL y no corre en GitHub Pages.
- Precios publicados:
  - GASO: Demo 0 · Esencial 3 500 CUP / 19 USD · Profesional 6 500 CUP / 39 USD · Empresarial 12 000 CUP / 79 USD.
  - wdevAI: edición gratuita · Pro USD 9 (activación próxima).
  - Finora: Demo 0 · Esencial 3 500 CUP / 19 USD · Profesional 6 500 CUP / 39 USD · Empresarial 12 000 CUP / 79 USD · Nodo 2 500 CUP / 15 USD.
  - AMUI: Base 0 · Starter Pro USD 3 · Studio Pro USD 10 · Enterprise Pro USD 25.

## Verificación local antes del push

Abrir `www/index.html` y comprobar que cargan estilos y que cada CTA apunta a:

1. `wdevai.html` → `wdevai/index.html`.
2. `finora.html` → `finora/demo/index.html` y `finora/index.html`.
3. `amui.html` → `amui/index.html`, `amui/plantilla.html`, `amui/PAGOS.md`, `amui/legal/*.md`.
4. `../suit/index.html` → presentaciones.
5. `https://github.com/AMDev1991` → perfil.
