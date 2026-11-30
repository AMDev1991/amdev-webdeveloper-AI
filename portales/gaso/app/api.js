/*
 * ISDE · Entregable web
 * Desarrollado por: Alejandro Moreno Mesa (alias amdev)
 * Teléfono: +5354601850 · Correo: alexmmesa2008@gmail.com
 * Propiedad y autoría: ISDE / Grupo Empresarial del Reciclaje · 2026
 *
 * Cliente HTTP del contrato JSON v1. Usa cookie de sesión y envía CSRF en
 * mutaciones. No guarda PAN, tokens ni secretos en localStorage.
 */
(function () {
  'use strict';
  var CFG = window.GASO.CONFIG;

  function buildUrl(path) {
    if (/^https?:\/\//.test(path)) return path;
    var p = path.charAt(0) === '/' ? path : '/' + path;
    return CFG.API_BASE + p;
  }

  async function request(path, options) {
    options = options || {};
    var method = (options.method || 'GET').toUpperCase();
    var headers = Object.assign({
      'Accept': 'application/json',
      'X-GASO-CLIENT': CFG.CLIENT || 'web',
    }, options.headers || {});
    var init = {
      method: method,
      credentials: 'same-origin',
      headers: headers,
    };
    if (options.body !== undefined) {
      headers['Content-Type'] = 'application/json; charset=utf-8';
      init.body = JSON.stringify(options.body);
    }

    var res;
    try {
      res = await fetch(buildUrl(path), init);
    } catch (e) {
      var net = new Error('No se pudo conectar con el servidor. Compruebe que Apache y MySQL estén activos.');
      net.status = 0;
      throw net;
    }

    var data = null;
    var text = await res.text();
    try { data = text ? JSON.parse(text) : null; } catch (_) { data = null; }

    if (!res.ok) {
      var msg = (data && data.error) ? data.error : ('Error HTTP ' + res.status);
      var err = new Error(msg);
      err.status = res.status;
      err.data = data;
      err.fields = (data && data.fields) ? data.fields : null;
      throw err;
    }
    return data;
  }

  function get(path) { return request(path); }
  function post(path, body) { return request(path, { method: 'POST', body: body || {} }); }
  function put(path, body) { return request(path, { method: 'POST', body: Object.assign({ _method: 'PUT' }, body || {}) }); }
  function del(path, body) { return request(path, { method: 'POST', body: Object.assign({ _method: 'DELETE' }, body || {}) }); }

  window.GASO.api = {
    request: request,
    get: get,
    post: post,
    put: put,
    del: del,
    session: function () { return get('/session'); },
    login: function (username, password, csrf) { return post('/login', { username: username, password: password, csrf: csrf }); },
    logout: function (csrf) { return post('/logout', { csrf: csrf }); },
    selectTenant: function (tenant_id, csrf) { return post('/tenants/select', { tenant_id: tenant_id, csrf: csrf }); },
    dashboard: function () { return get('/dashboard'); },
    catalogs: function () { return get('/catalogs'); },
    list: function (resource) { return get('/' + resource); },
    canonical: function () { return get('/canonical'); },
    recharges: function () { return get('/recharges'); },
    createRecharge: function (body) { return post('/recharges', body); },
    deleteRecharge: function (id, csrf) { return del('/recharges/' + id, { csrf: csrf }); },
    create: function (resource, body) { return post('/' + resource, body); },
    update: function (resource, id, body) { return put('/' + resource + '/' + id, body); },
    remove: function (resource, id, body) { return del('/' + resource + '/' + id, body); },
    report: function (tipo, qs) { return get('/reports/' + tipo + (qs || '')); },
    approve: function (id, referencia, csrf) { return post('/canonical/' + id + '/approve', { referencia: referencia, csrf: csrf }); },
    reject: function (id, referencia, csrf) { return post('/canonical/' + id + '/reject', { referencia: referencia, csrf: csrf }); },
    // Consola de control: solo web (X-GASO-CLIENT: web) y solo superadmin.
    control: function () { return get('/control'); },
    controlAudit: function () { return get('/control/audit'); },
    controlLoginAttempts: function () { return get('/control/login-attempts'); },
    controlSettings: function () { return get('/control/settings'); },
    saveSettings: function (settings, csrf) { return post('/control/settings', { settings: settings, csrf: csrf }); },
    controlChangelog: function () { return get('/control/changelog'); },
    addChangelog: function (datos, csrf) { return post('/control/changelog', Object.assign({}, datos, { csrf: csrf })); },
    controlPlan: function () { return get('/control/plan'); },
    addPlan: function (datos, csrf) { return post('/control/plan', Object.assign({}, datos, { csrf: csrf })); },
    updatePlan: function (id, datos, csrf) { return put('/control/plan/' + id, Object.assign({}, datos, { csrf: csrf })); },
    costSheets: function () { return get('/control/cost-sheets'); },
    saveCostSheet: function (datos, csrf) { return post('/control/cost-sheets', Object.assign({}, datos, { csrf: csrf })); },
    deleteCostSheet: function (id, csrf) { return del('/control/cost-sheets/' + id, { csrf: csrf }); },
    controlDbViews: function () { return get('/control/db-views'); },
    generateDbViews: function (csrf) { return post('/control/db-views', { csrf: csrf }); },
  };
})();
