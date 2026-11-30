# Gaso — cliente React (Firefox / XAMPP)

**Alejandro Moreno Mesa (amdev)** · +5354601850 · alexmmesa2008@gmail.com · ISDE / Grupo Empresarial del Reciclaje · 2026

Cliente web para el control de combustible. Usa **React 18 + Bootstrap 5** desde archivos
locales (sin Node, sin build, sin CDN en ejecución) y consume el backend PHP por JSON.

## Abrir en Firefox

1. Monta `03_GASO/src/` como `C:\xampp\htdocs\gaso` (o la ruta equivalente en tu XAMPP).
2. Crea/importa la BD como indica `../../README.md` y copia `.env.demo` a `.env`.
3. Inicia Apache y MySQL.
4. Abre: `http://localhost/gaso/public/app/`

Login demo: `admin` / `Demo1234!`

## Qué incluye

- **Panel**: KPIs operativos y últimos repostajes.
- **Repostaje / Asignación**: formularios que usan la tasa oficial de `currency_rates`.
- **Consumos / Asignaciones**: listados con anulación lógica.
- **Canónica**: compuerta humana; aprobar/rechazar exige referencia escrita.
- **Vehículos, Conductores, Tarjetas**: catálogos. Las tarjetas nunca muestran el número completo.
- **Informes**: saldos, consumo por vehículo/conductor/empresa, auditoría y CSV local.
- **Tasas / Usuarios / Empresas**: administración según rol.
- **Consola de control**: solo para `superadmin` en la web; bitácora, ajustes y ficha de costo.
  NO aparece en la APK. Detalles en `../../CONTROL_WEB.md`.

## Contrato y seguridad

- API JSON: `../api/v1` (ver `../../API_CONTRATO.md`).
- CSRF en toda mutación; sesión por cookie `gaso_session`.
- Nunca se guarda PAN, `card_token`, ni contraseña en el navegador.
- Los movimientos entran en **borrador**; solo un admin con referencia escrita los aprueba.

## Para el APK (siguiente etapa)

Cuando pases a Android con Capacitor, cambia la base del API antes de cargar `config.js`:

```html
<script>window.GASO_API_BASE = 'https://tu-servidor/gaso/public/api/v1';</script>
```

El cliente ya está separado por contrato JSON; el APK reutiliza esta misma UI y el mismo backend.
En la copia Android dejar `CLIENT: 'apk'` y `CONTROL_WEB_ONLY: false` en `config.js`: el menú
«Consola de control» no se renderiza y el backend rechaza sus rutas con `403`.