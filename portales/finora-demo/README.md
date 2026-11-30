# Finora by amdev · Demo funcional

Demo **local y offline-first** de la plataforma financiera y operativa para MIPYMES cubanas. No necesita instalación de dependencias ni conexión a internet para funcionar.

## Cómo abrirla

Opción rápida:

```bash
xdg-open finora-demo/index.html
```

O con servidor local (recomendado para probar el *service worker* y los estilos compartidos):

```bash
python3 -m http.server 4180 --directory .
# abrir http://localhost:4180/finora-demo/index.html
```

Al entrar aparece una ventana flotante para elegir entre tres aspectos: **Claro**, **amdev** (negro/rojo del sitio de amdev) y **AMUI** (framework de amdev). La elección se guarda en este dispositivo y se puede cambiar desde el botón inferior derecho o desde **Sistema → Cambiar aspecto**. El conmutador **Demo / Final** de la cabecera muestra la misma interfaz como demostración o como producto final (Nodo del Dueño, cifrado y licencia). La navegación está agrupada en los menús **Operaciones**, **Finanzas**, **Dirección** y **Sistema**.

## Qué incluye esta demo

| Módulo | Funcionalidad demostrada |
|---|---|
| **Panel CEO** | KPIs, ventas de 7 días, mezcla de pagos, alertas, patrimonio y acciones rápidas |
| **Punto de venta** | Catálogo, búsqueda, carrito, cantidades, pago combinado, multimoneda con tasas configurables |
| **Cierre de caja** | Conteo por denominación, pagos digitales, descuadre y registro del turno |
| **Inventario** | Stock, mínimos, valorización, alta de productos y ajuste rápido |
| **Finanzas** | Activos, pasivos, patrimonio neto, flujo de caja, salida diaria media y *runway* |
| **Turnos y aporte** | Ranking por índice ponderado, desglose de factores e incentivo sugerido |
| **Estados** | Balance, estado de resultados, flujo de efectivo y exportación CSV |
| **Datos** | Exportación/importación JSON, CSV, reinicio y estado de instalación PWA |

## Datos y privacidad

- Los datos se guardan en `localStorage` del navegador bajo la clave `finora_demo_v3`.
- **No hay servidor, telemetría ni envío automático** de información.
- La demo se siembra con datos de ejemplo (`Tienda La Esquina`) para que todos los módulos tengan contenido desde el primer arranque.
- En producción, esta capa se sustituye por SQLite cifrado y el **Nodo del Dueño** con sincronía bajo llaves del propietario.

## Atajos útiles

- `data-action` en la interfaz → acciones en `app.js`.
- `window.__finora` en la consola expone `state`, `save()`, `render()` y `seed()` para depuración.
- Para cambiar tasas de USD/EUR/MLC en la demo, editar `state.meta.rates` en consola y ejecutar `__finora.save()`.

## Estado de producto

Esta es una **demo de producción comercial**, no el sistema final multiplataforma. Valida el flujo, la narrativa de venta y los indicadores. La versión final debe pasar por F0 (entrevistas y revisión jurídica/laboral) antes de escribir el código de Android/escritorio.

**Desarrollado por amdev** · Alex Moreno · alexmmesa2008@gmail.com · +5354601850
