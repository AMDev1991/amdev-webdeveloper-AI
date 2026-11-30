# Manual CEO de AMUI

**Última actualización:** 30 de noviembre de 2026  
**Autoría:** amdev (Alexander Mesa)  
**Contacto:** amdevfrontend@gmail.com

---

## 1. Qué es AMUI

AMUI es un **framework de interfaz web ligero** (HTML, CSS y JavaScript) creado con el estilo visual de amdev: negro `#050505`, superficies `#121212` y `#1a1a1a`, blanco, gris `#a0a0a0`, rojo `#e31837`, degradado `#ff4d6d`, y verde `#22c55e` solo para estados de éxito.

**No es** React, Vue, Angular ni depende de paquetes externos. No usa `npm`, no requiere build. Se descarga una carpeta o se copia una plantilla y funciona abriendo archivos en el navegador.

### Filosofía

- **Velocidad sobre complejidad:** para lanzar páginas y productos pequeños en horas, no días.
- **Control total:** el código es tuyo, editable y legible.
- **Consistencia visual:** una paleta única, tipografía Montserrat, componentes con nombre claro.
- **Gratis para empezar, Pro para cerrar proyectos:** la guía y el CSS mínimo atraen; los 60 elementos Pro se venden por pack.

---

## 2. Qué incluye el producto

### 2.1 Guía pública (gratis)

- `index.html`: guía desde cero con ejemplos en vivo y botones de copiar.
- `amui-lite.css`: CSS mínimo descargable (tokens, botones, tarjetas, campos, tablas, utilidades).
- Módulos base opcionales: `amui.css`, `amui-components.css`, `amui-data.css`, `amui-interactive.css`, `amui-store.css`, `amui.js`, `amui-store.js`.
- 6 plantillas: 3 sencillas (freelancer, agencia, consultoría) y 3 Pro (SaaS, empresa, panel).

### 2.2 Área Pro (de pago)

Acceso por **clave de un solo uso**, vinculada al email o WhatsApp que la recibió.

- **60 elementos Pro** en tres packs:
  - **Starter Pro** — 10 elementos, USD 3
  - **Studio Pro** — 29 elementos (incluye Starter), USD 10
  - **Enterprise Pro** — 60 elementos (incluye Studio y plantillas Pro), USD 25
- Cada venta entrega:
  - ZIP con módulos CSS/JS del pack, `ejemplo.html`, licencia personalizada, factura y `LEEME.txt`.
  - Clave de acceso al área privada para ver ejemplos y descargar archivos.

### 2.3 Servicio de acceso (`servidor/`)

- Node.js + SQLite local (`better-sqlite3`).
- Validación de clave, sesión con cookie `HttpOnly`, recuperación por enlace de un solo uso.
- Lotes de códigos por `app_id` (reutilizable para otras apps).
- API `/api/emitir` para generar y enviar clave (SMTP o enlace `wa.me`).

---

## 3. Evaluación de AMUI

### 3.1 Fortalezas

| Área | Evaluación |
| --- | --- |
| Simplicidad | Muy alta: sin build, sin npm, sin configuración compleja. |
| Velocidad de integración | Alta: copiar archivos y pegar clases HTML. |
| Estilo coherente | Alto: paleta cerrada, fácil de mantener. |
| Coste de entrada | Cero para el usuario que solo quiere la guía/base. |
| Diferenciación | Media: no compite con Bootstrap en tamaño, compite en “estilo amdev + rapidez”. |

### 3.2 Debilidades

| Área | Evaluación |
| --- | --- |
| Ecosistema | Bajo: sin comunidad grande, sin plugins de terceros. |
| Accesibilidad | Variable: mejorar tests, pero la base ya usa atributos ARIA en componentes. |
| Documentación visual | Media: la guía existe, pero faltan capturas y tutoriales en video. |
| Escalabilidad para apps grandes | Limitada: es un framework de UI, no un sistema de componentes con estado complejo. |

### 3.3 Oportunidades

- Vender packs Pro a freelancers y agencias pequeñas.
- Crear variantes por nicho (restaurantes, consultoras, portafolios).
- Reutilizar el sistema de claves para otros productos (paneles, cursos, herramientas internas).
- Ofrecer plantillas personalizadas como servicio adicional.

### 3.4 Amenazas

- Competencia gratuita fuerte (Bootstrap, Tailwind, componentes de shadcn sin React en algunos casos).
- Clientes que esperan “instalar con npm” sin entender que AMUI es deliberadamente simple.
- Restricciones de cobro desde Cuba y cambio de políticas de remesas/cripto.

---

## 4. Qué hay en el mercado (contexto)

| Producto | Enfoque | Precio típico | Diferencia con AMUI |
| --- | --- | --- | --- |
| Bootstrap | Componentes genéricos, muy documentado | Gratis | AMUI tiene estilo propio, menos opciones, más rápido de adoptar. |
| Tailwind CSS | Utilidades, requiere proceso de build en proyectos serios | Gratis | AMUI es “pegar clases” sin build. |
| Bulma | CSS puro, moderno | Gratis | AMUI está diseñado alrededor del estilo amdev y vende packs Pro. |
| Plantillas premium (ThemeForest, etc.) | Diseños completos | USD 15–80+ | AMUI vende componentes y sistema, no solo una plantilla suelta. |

**Posicionamiento recomendado:** “El estilo amdev, listo para usar, sin build, con packs Pro para cerrar proyectos más rápido”.

---

## 5. ¿Quién necesita AMUI?

### Perfiles principales

1. **Freelancers web** que hacen sitios rápidos y quieren un look consistente sin diseñar desde cero.
2. **Pequeñas agencias** que repiten patrones (botones, formularios, tablas, modales) en varios clientes.
3. **Emprendedores** que necesitan una landing o panel básico sin contratar a un diseñador.
4. **Desarrolladores que prefieren HTML/CSS puro** y evitan frameworks JavaScript pesados.

### No es ideal para

- Equipos grandes con design system corporativo estricto.
- Proyectos que requieren componentes complejos con estado (por ejemplo, editores avanzados) sin desarrollo adicional.
- Clientes que exigen solo Tailwind o React.

---

## 6. Modelo de negocio

### 6.1 Oferta

- **Gratis:** guía, CSS base, CSS mínimo (`amui-lite.css`), plantillas sencillas, ejemplos públicos.
- **Pro (pago único):** Starter USD 3, Studio USD 10, Enterprise USD 25.
- **Servicios adicionales (futuro):** personalización, plantillas a medida, soporte prioritario, licencias de equipo/white-label.

### 6.2 Funnel

1. El visitante llega a `index.html` (GitHub Pages, enlace directo, redes).
2. Ve ejemplos funcionando y descarga `amui-lite.css` o copia la guía.
3. Encuentra los anuncios/tickers que lo llevan a la sección de packs.
4. Añade packs al carrito, prepara el pedido y lo envía por correo.
5. Paga por la vía acordada (remesa o USDT).
6. Recibe ZIP + licencia + factura + clave de acceso.
7. Entra al área Pro, valida la clave y descarga los archivos de su pack.
8. Opcional: sube de pack pagando la diferencia.

### 6.3 Precios y anclaje

- **Starter USD 3:** puerta de entrada, bajo riesgo, ideal para probar.
- **Studio USD 10:** recomendado, más elementos y mejor relación valor/precio.
- **Enterprise USD 25:** ancla alta, incluye todo y plantillas Pro.

**Regla:** los precios son en USD, pago único, sin suscripción. Las comisiones de pago/cambio las paga el cliente.

### 6.4 Licencia (resumen)

- Uso comercial ilimitado en proyectos propios y de clientes.
- No revender los módulos Pro como plantilla genérica ni publicarlos en repositorios públicos.
- Actualizaciones menores del mismo pack por 12 meses.
- Licencia personalizada incluida en cada ZIP (`LICENCIA.txt`).

### 6.5 Entrega

- **Manual al inicio:** ZIP generado con `privado/generar_pedido.py`, clave emitida con `servidor/cli.js` o `servidor/api/emitir`.
- **Clave:** hash en SQLite, un solo uso, ligada al email/WhatsApp del comprador.
- **Recuperación:** enlace de un solo uso al mismo destino (no revela la clave original).
- **Entrega asistida:** correo desde `amdevfrontend@gmail.com` con ZIP, clave y pasos.

### 6.6 Costes operativos (estimación)

| Concepto | Coste |
| --- | --- |
| Hosting guía (GitHub Pages) | USD 0 |
| Dominio propio (opcional) | USD 10–15/año |
| Correo dedicado (ya existe) | USD 0 (cuenta Gmail) |
| Servidor para área Pro (cuando se publique) | USD 3–7/mes (VPS básico) o gratis en pruebas locales |
| Comisiones de remesa/USDT | Las paga el cliente o se negocian |

### 6.7 Métricas clave a seguir

- Visitas a `index.html` y a la sección de packs.
- Clics en “Añadir al carrito” y en “Preparar pedido”.
- Pedidos enviados por correo (`mailto:`).
- Ventas confirmadas (por pago recibido).
- Conversión: pedidos enviados / ventas confirmadas.
- Módulo más descargado o pack más vendido.
- Tasa de recuperación de claves (cuántas personas piden enlace de recuperación).

---

## 7. Cómo cobrar (guía práctica)

### 7.1 Vías recomendadas ahora

1. **Remesa (Western Union / MoneyGram)**
   - Cliente paga en su país, tú retiras en Cuba.
   - Datos de receptor claros en `PAGOS.md` (nombre exacto, ciudad, teléfono).
   - Cliente envía MTCN + número de pedido.

2. **USDT (TRC20)**
   - Dirección pública en `PAGOS.md`.
   - Cliente envía hash de transacción + número de pedido.
   - Espera confirmaciones antes de entregar.

### 7.2 Qué NO hacer ahora

- No afirmar que aceptas “Stripe/PayPal propios” desde Cuba sin cuenta en otro país.
- No usar la tarjeta de un amigo como si fuera tuya sin dejar claro que la cuenta es de él y que asume riesgos.
- No guardar datos de tarjeta en ningún archivo.

### 7.3 Flujo operativo (paso a paso)

1. Cliente prepara pedido en la guía y envía correo a `amdevfrontend@gmail.com`.
2. Respondes con instrucciones de pago de `PAGOS.md`.
3. Cliente paga y envía comprobante.
4. Verificas el pago.
5. Generas ZIP:
   ```bash
   cd amui/privado
   python3 generar_pedido.py --pack studio --pedido AMUI-XXXXXXXX --correo cliente@ejemplo.com
   ```
6. Emite clave (con servidor local activo):
   ```bash
   curl -X POST http://localhost:3000/api/emitir \
     -H 'x-admin-key: TU_CLAVE' \
     -d 'pack=studio&destino=cliente@ejemplo.com&canal=email&pedido=AMUI-XXXXXXXX'
   ```
   O manualmente: `node servidor/cli.js entregar amui LOTE ...` (según tu flujo).
7. Envías correo con ZIP adjunto + clave + enlace al área Pro.
8. Anotas en `privado/pedidos/registro.csv`.

### 7.4 Política de reembolsos (resumen)

- 14 días si el pack no se entrega o falla.
- No hay reembolso si ya descargaste y usaste los archivos sin defecto.
- Cambios de pack: pagas la diferencia, no reembolso.

Detalles en `legal/REEMBOLSOS.md`.

---

## 8. Cómo vender (mensajes y canales)

### 8.1 Mensaje principal

“AMUI es el estilo amdev en componentes listos: sin build, sin npm, copia y usa. La guía es gratis; los packs Pro te ahorran horas en proyectos reales.”

### 8.2 Canales sugeridos

- Tu web principal `amdev`.
- Redes sociales donde ya publicas proyectos (Instagram, Facebook, LinkedIn).
- Grupos de freelancers/desarrolladores en español.
- Portafolio: muestra una plantilla AMUI como ejemplo.

### 8.3 Objecciones comunes y respuestas

| Objección | Respuesta |
| --- | --- |
| “¿Por qué no Bootstrap?” | Bootstrap es genérico; AMUI trae el estilo amdev y packs con componentes pulidos para vender proyectos más rápido. |
| “¿Necesito npm?” | No, todo funciona abriendo archivos o copiando una carpeta. |
| “¿La guía es suficiente?” | La guía es gratis y completa para aprender; los Pro son versiones avanzadas con más estados y lógica lista. |
| “¿Puedo usarlo en proyectos de clientes?” | Sí, con cualquier pack Pro que compres (licencia comercial ilimitada). |

---

## 9. Publicación en GitHub Pages (pasos)

1. Crea un repositorio público (por ejemplo, `amui`).
2. Sube el contenido de `amui/` **sin**:
   - `privado/pro/`, `privado/packs/`, `privado/pedidos/`, `*.zip`
   - `servidor/datos/`, `servidor/node_modules/`, `.env`
3. Activa GitHub Pages apuntando a la rama y carpeta correctas.
4. Verifica que `index.html`, `plantilla.html`, `plantillas/*`, `legal/*`, `PAGOS.md` funcionen.
5. Cambia el enlace “Entrar con mi clave” en `index.html` a la URL del servicio Pro cuando esté en un servidor.

---

## 10. Automatización futura (opcional)

- **Servidor Pro en VPS:** despliega `servidor/` con `node servidor.js` detrás de un reverse proxy (Nginx/Caddy) y HTTPS.
- **SMTP real:** configura Gmail con contraseña de aplicación en `.env`.
- **Notificaciones:** recibe avisos por correo cuando `api/emitir` se ejecute.
- **Integración con pagos externos:** si en el futuro usas una pasarela, conecta webhooks para llamar a `api/emitir` automáticamente.

---

## 11. Riesgos y mitigaciones

| Riesgo | Mitigación |
| --- | --- |
| Pocos compradores al inicio | Ofrecer Starter muy barato, mejorar ejemplos, publicar plantillas gratuitas que muestren el valor. |
| Claves compartidas | Vigilar `destino_hash`, límites de recuperación, revocar tokens desde la base si hace falta. |
| Problemas de pago desde Cuba | Mantener remesa/USDT claros en `PAGOS.md`, responder rápido a dudas. |
| Falta de tiempo para soporte | Definir tiempos de respuesta (por ejemplo, 48 horas) y mantener FAQ en la guía. |

---

## 12. Resumen ejecutivo (1 página)

- **Producto:** framework CSS/JS estilo amdev + guía + packs Pro (10/29/60 elementos) por USD 3/10/25.
- **Diferencial:** sin build, sin dependencias, listo para freelancers/agencias que quieren velocidad y consistencia.
- **Modelo:** pago único, entrega manual asistida (ZIP + clave Pro), cobro por remesa o USDT mientras no haya pasarela propia.
- **Próximos pasos:** rellenar `PAGOS.md`, probar venta completa del Starter, publicar guía en GitHub Pages, mover el servicio Pro a un VPS cuando tenga ventas constantes.
- **Objetivo a 3 meses:** validar demanda con 10–20 ventas, mejorar documentación y preparar al menos 1 plantilla adicional.

---

*Fin del manual.*