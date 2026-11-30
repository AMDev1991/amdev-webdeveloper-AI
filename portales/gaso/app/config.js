/*
 * ISDE · Entregable web
 * Desarrollado por: Alejandro Moreno Mesa (alias amdev)
 * Teléfono: +5354601850 · Correo: alexmmesa2008@gmail.com
 * Propiedad y autoría: ISDE / Grupo Empresarial del Reciclaje · 2026
 */
(function () {
  'use strict';
  var base = window.GASO_API_BASE || '../api/v1';
  base = String(base).replace(/\/+$/, '');
  window.GASO = window.GASO || {};
  window.GASO.CONFIG = {
    API_BASE: base,
    APP_NAME: 'Gaso',
    // La APK reutiliza este mismo cliente/API, pero debe dejar CLIENT='apk'
    // y CONTROL_WEB_ONLY=false: la consola de control NO se incluye en la APK.
    CLIENT: 'web',
    CONTROL_WEB_ONLY: true,
    // Solo para el entorno local de demostración. Poner false antes de usar en producción:
    // oculta la credencial de ejemplo en la pantalla de acceso.
    DEMO: true,
    OWNER: 'Alejandro Moreno Mesa (amdev)',
    CONTACT: '+5354601850 · alexmmesa2008@gmail.com',
    ORG: 'ISDE / Grupo Empresarial del Reciclaje',
    YEAR: '2026',
  };
})();
