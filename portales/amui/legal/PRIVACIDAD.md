# Privacidad · AMUI

La guía es estática, pero el área Pro usa un servicio propio con una base SQLite para validar claves. Aquí está qué se guarda y por qué.

## Qué se guarda en tu dispositivo

La guía usa `localStorage` solo en tu navegador:

- el carrito de la tienda;
- el tema claro u oscuro;
- las preferencias de cookies;
- los atajos de teclado y las preferencias de los ejemplos.

Puedes borrarlo todo desde la configuración de tu navegador. Nada de eso se envía a amdev.

El área Pro pone una cookie de sesión `HttpOnly` que no es legible desde JavaScript. Caduca a los 7 días y se elimina al pulsar «Salir».

## Qué se guarda en el servicio Pro

Al validar una clave se registran:

- el identificador interno del token usado;
- el pack autorizado y la fecha;
- el canal elegido (email o WhatsApp);
- el email o número **guardado como hash**, no en texto plano;
- el número de pedido, si vino en el resumen;
- IP y hora del evento, solo para frenar intentos repetidos.

La clave original nunca se guarda: en la base solo existe su hash. Por eso no se puede recuperar; se emite una nueva.

## Qué se envía por correo o WhatsApp

- El resumen del pedido: lo copias o abres en tu programa de correo; **tú decides enviarlo**.
- La clave de acceso: la emite amdev por email o por un enlace `wa.me` que se envía manualmente.
- El enlace de recuperación: se envía al mismo email o WhatsApp usado al validar, caduca en 2 horas y sirve una sola vez.

Esos datos se usan solo para entregar el producto, emitir la factura y permitir la recuperación de acceso.

## Enlaces a terceros

Cuando se configure una vía de pago, el botón abrirá la página de esa plataforma y aplicará su política de privacidad. AMUI no inserta analítica ni scripts de seguimiento de terceros.

## Tus opciones

Puedes pedir acceso, corrección o borrado de los datos del pedido y de la clave escribiendo a [amdevfrontend@gmail.com](mailto:amdevfrontend@gmail.com) e indicando el número de pedido o el destino usado.

No se venden ni comparten datos personales.
