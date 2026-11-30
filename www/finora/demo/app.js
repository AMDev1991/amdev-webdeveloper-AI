/* Finora by amdev — demo funcional offline-first. Sin dependencias externas. */
(() => {
  'use strict';

  const STORAGE_KEY = 'finora_demo_v3';
  const CASHIER_NAMES = ['Yanet', 'Carlos', 'Alex'];
  const METHODS = [
    { id: 'Efectivo CUP', currency: 'CUP', rate: 1 },
    { id: 'Transfermóvil', currency: 'CUP', rate: 1 },
    { id: 'EnZona', currency: 'CUP', rate: 1 },
    { id: 'USD', currency: 'USD', rate: 320 },
    { id: 'MLC', currency: 'MLC', rate: 24 },
    { id: 'EUR', currency: 'EUR', rate: 340 }
  ];
  const DENOMS = [1000, 500, 200, 100, 50, 20, 10, 5, 1];

  const ui = {
    cart: [],
    cashier: 'Yanet',
    search: '',
    finTab: 'patrimonio',
    lastReceipt: null,
    closeResult: null,
    toastTimer: null
  };

  let state = load();

  /* ---------- utilidades ---------- */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const uid = (p = 'id') => `${p}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = (n) => new Intl.NumberFormat('es-CU', { maximumFractionDigits: 0 }).format(Number(n) || 0);
  const money = (n, cur = 'CUP') => `${num(n)} ${cur}`;
  const round = (n, d = 0) => Number((Number(n) || 0).toFixed(d));
  const isoDate = (d = new Date()) => d.toISOString().slice(0, 10);
  const shiftDays = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return isoDate(d); };
  const prettyDate = (s) => { try { return new Date(`${s}T12:00:00`).toLocaleDateString('es-CU', { day: '2-digit', month: 'short' }); } catch { return s; } };
  const sum = (arr, fn = (x) => x) => arr.reduce((a, x) => a + (Number(fn(x)) || 0), 0);
  const val = (form, name) => (form.elements[name]?.value ?? '').trim();
  const numVal = (form, name) => Number(val(form, name)) || 0;

  function toast(message) {
    const el = $('#toast');
    el.textContent = message;
    el.classList.add('show');
    clearTimeout(ui.toastTimer);
    ui.toastTimer = setTimeout(() => el.classList.remove('show'), 2800);
  }

  function download(filename, content, type = 'application/json') {
    const blob = new Blob([content], { type: `${type};charset=utf-8` });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  /* ---------- datos semilla ---------- */
  function seed() {
    const products = [
      ['p1', 'Café molido 1 lb', 'CAF-001', 320, 210, 24, 6, 'libra'],
      ['p2', 'Leche condensada', 'LEC-002', 95, 62, 40, 10, 'lata'],
      ['p3', 'Pan de masa madre', 'PAN-003', 60, 35, 18, 6, 'unidad'],
      ['p4', 'Azúcar 1 lb', 'AZU-004', 78, 52, 50, 12, 'libra'],
      ['p5', 'Huevos · docena', 'HUE-005', 210, 155, 12, 4, 'docena'],
      ['p6', 'Refresco 1.5 L', 'REF-006', 110, 72, 30, 8, 'botella'],
      ['p7', 'Jugo natural', 'JUG-007', 85, 50, 20, 6, 'vaso'],
      ['p8', 'Caja de pastelitos', 'PAS-008', 150, 95, 15, 5, 'caja']
    ].map(([id, name, sku, price, cost, stock, minStock, unit]) => ({ id, name, sku, price, cost, stock, minStock, unit }));

    const byId = Object.fromEntries(products.map((p) => [p.id, p]));
    const templates = [
      [-6, 'Yanet', [['p1', 2], ['p3', 4], ['p2', 2]], [['Efectivo CUP', 900], ['Transfermóvil', 300]], true],
      [-6, 'Carlos', [['p5', 1], ['p4', 2], ['p6', 2]], [['Efectivo CUP', 600], ['EnZona', 181]], true],
      [-5, 'Yanet', [['p1', 3], ['p8', 2], ['p7', 3]], [['Transfermóvil', 900], ['Efectivo CUP', 480]], true],
      [-5, 'Alex', [['p2', 4], ['p4', 3]], [['Efectivo CUP', 400], ['EnZona', 191]], true],
      [-4, 'Carlos', [['p3', 6], ['p6', 3], ['p7', 2]], [['Efectivo CUP', 700], ['Transfermóvil', 250]], true],
      [-4, 'Yanet', [['p1', 2], ['p5', 1], ['p8', 1]], [['Transfermóvil', 900]], true],
      [-3, 'Yanet', [['p1', 4], ['p2', 3], ['p3', 5]], [['Efectivo CUP', 1000], ['EnZona', 880]], true],
      [-3, 'Carlos', [['p4', 4], ['p6', 4]], [['Efectivo CUP', 560]], true],
      [-2, 'Alex', [['p7', 6], ['p8', 3]], [['Transfermóvil', 720]], true],
      [-2, 'Yanet', [['p1', 3], ['p5', 2]], [['Efectivo CUP', 900], ['EnZona', 600]], true],
      [-1, 'Carlos', [['p3', 8], ['p2', 4], ['p6', 2]], [['Efectivo CUP', 800], ['Transfermóvil', 502]], true],
      [-1, 'Yanet', [['p1', 4], ['p8', 4], ['p7', 4]], [['EnZona', 1000], ['Efectivo CUP', 720]], true],
      [0, 'Yanet', [['p1', 2], ['p3', 3], ['p7', 2]], [['Efectivo CUP', 700], ['Transfermóvil', 550]], false],
      [0, 'Carlos', [['p5', 1], ['p6', 2], ['p2', 2]], [['Efectivo CUP', 500], ['EnZona', 305]], false],
      [0, 'Alex', [['p4', 2], ['p8', 2]], [['Transfermóvil', 500]], false]
    ];

    const sales = templates.map(([offset, cashier, items, pays, closed], i) => {
      const lines = items.map(([id, qty]) => {
        const p = byId[id];
        return { productId: id, name: p.name, qty, price: p.price, cost: p.cost };
      });
      const total = sum(lines, (l) => l.price * l.qty);
      const profit = sum(lines, (l) => (l.price - l.cost) * l.qty);
      const payments = pays.map(([method, cup]) => {
        const m = METHODS.find((x) => x.id === method);
        return { method, currency: m.currency, rate: m.rate, original: round(cup / m.rate, 2), cup };
      });
      const received = sum(payments, (p) => p.cup);
      return {
        id: `s${String(i + 1).padStart(3, '0')}`,
        date: shiftDays(offset),
        cashier, items: lines, total, profit, payments, received,
        change: round(received - total), closed
      };
    });

    const mkShift = (id, date, cashier, hours, netSales, c) => ({
      id, date, cashier, hours, netSales,
      components: c
    });
    const shifts = [
      mkShift('t1', shiftDays(-3), 'Yanet', 6, 1880, { sales: 94, margin: 88, cash: 96, productivity: 91, stock: 84, quality: 95 }),
      mkShift('t2', shiftDays(-2), 'Carlos', 5, 1210, { sales: 72, margin: 68, cash: 84, productivity: 76, stock: 90, quality: 82 }),
      mkShift('t3', shiftDays(-1), 'Yanet', 7, 2315, { sales: 98, margin: 92, cash: 92, productivity: 95, stock: 88, quality: 96 }),
      mkShift('t4', shiftDays(-1), 'Alex', 4, 810, { sales: 61, margin: 70, cash: 90, productivity: 64, stock: 72, quality: 86 }),
      mkShift('t5', shiftDays(0), 'Carlos', 5, 1395, { sales: 80, margin: 74, cash: 88, productivity: 82, stock: 86, quality: 84 })
    ];

    const assets = [
      { id: 'a1', name: 'Efectivo en caja', type: 'Liquidez', value: 18500 },
      { id: 'a2', name: 'Cuenta bancaria', type: 'Liquidez', value: 42000 },
      { id: 'a3', name: 'Inventario', type: 'Activo corriente', value: sum(products, (p) => p.stock * p.cost) },
      { id: 'a4', name: 'Equipos y muebles', type: 'Activo fijo', value: 35000 },
      { id: 'a5', name: 'Cuentas por cobrar', type: 'Activo corriente', value: 5600 }
    ];
    const liabilities = [
      { id: 'l1', name: 'Proveedores', type: 'Corriente', value: 9800, dueDate: shiftDays(7) },
      { id: 'l2', name: 'Préstamo amdev', type: 'Largo plazo', value: 15000, dueDate: shiftDays(90) },
      { id: 'l3', name: 'Obligaciones fiscales', type: 'Corriente', value: 4200, dueDate: shiftDays(15) }
    ];
    const cashflows = [
      [-9, 'in', 'Ventas del día', 1620], [-9, 'out', 'Compra de mercancía', 740],
      [-8, 'in', 'Ventas del día', 1880], [-8, 'out', 'Gasto operativo', 320],
      [-7, 'in', 'Ventas del día', 1490], [-7, 'out', 'Compra de mercancía', 610],
      [-6, 'in', 'Ventas del día', 2210], [-6, 'out', 'Servicios', 280],
      [-5, 'in', 'Ventas del día', 1980], [-5, 'out', 'Compra de mercancía', 850],
      [-4, 'in', 'Ventas del día', 2370], [-4, 'out', 'Gasto operativo', 410],
      [-3, 'in', 'Ventas del día', 1880], [-3, 'out', 'Compra de mercancía', 690],
      [-2, 'in', 'Ventas del día', 2120], [-2, 'out', 'Servicios', 300],
      [-1, 'in', 'Ventas del día', 2605], [-1, 'out', 'Compra de mercancía', 920],
      [0, 'in', 'Ventas del día', 1845], [0, 'out', 'Gasto operativo', 360]
    ].map(([offset, type, category, amount], i) => ({ id: `cf${i}`, date: shiftDays(offset), type, category, amount }));

    return {
      meta: { version: 3, business: 'Tienda La Esquina', owner: 'Alex Moreno', created: isoDate(), rates: { USD: 320, EUR: 340, MLC: 24 } },
      products, sales, shifts, assets, liabilities, cashflows,
      settings: { weights: { sales: 30, margin: 25, cash: 15, productivity: 10, stock: 10, quality: 10 }, incentivePool: 500 }
    };
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed?.meta?.version === 3 && Array.isArray(parsed.products)) return parsed;
      }
    } catch (e) { console.warn('No se pudo leer demo guardada', e); }
    return seed();
  }
  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { console.warn('No se pudo guardar', e); }
  }

  /* ---------- cálculos ---------- */
  const todaySales = () => state.sales.filter((s) => s.date === isoDate());
  const openSales = () => state.sales.filter((s) => !s.closed);
  const inventoryValue = () => sum(state.products, (p) => p.stock * p.cost);
  const assetsTotal = () => sum(state.assets, (a) => a.value) + inventoryValue();
  const liabilitiesTotal = () => sum(state.liabilities, (l) => l.value);
  const netWorth = () => assetsTotal() - liabilitiesTotal();
  const cashAvailable = () => sum(state.assets.filter((a) => a.type === 'Liquidez'), (a) => a.value);
  const totalRevenue = () => sum(state.sales, (s) => s.total);
  const totalProfit = () => sum(state.sales, (s) => s.profit);
  const discrepancy = () => round(sum(openSales(), (s) => s.change), 0);

  function scoreOf(shift) {
    const w = state.settings.weights;
    const c = shift.components || {};
    const totalWeight = sum(Object.values(w));
    return round(sum(Object.keys(w), (k) => (Number(c[k]) || 0) * w[k]) / (totalWeight || 100));
  }
  const rankedShifts = () => [...state.shifts].sort((a, b) => scoreOf(b) - scoreOf(a));

  function salesByDay(days = 7) {
    const out = [];
    for (let i = days - 1; i >= 0; i--) {
      const d = shiftDays(-i);
      out.push({ date: d, value: sum(state.sales.filter((s) => s.date === d), (s) => s.total) });
    }
    return out;
  }

  function paymentMix() {
    const map = {};
    state.sales.forEach((s) => s.payments.forEach((p) => { map[p.method] = (map[p.method] || 0) + p.cup; }));
    return Object.entries(map).map(([method, value]) => ({ method, value })).sort((a, b) => b.value - a.value);
  }

  function burnRunway() {
    const outs = state.cashflows.filter((c) => c.type === 'out');
    const days = 7;
    const avgOut = sum(outs.slice(-days), (c) => c.amount) / days;
    const runway = avgOut > 0 ? Math.round(cashAvailable() / avgOut) : 999;
    return { avgOut: round(avgOut), runway };
  }

  function chartBars(data, altIndex = -1) {
    if (!data.length) return '<div class="empty">Sin datos para graficar.</div>';
    const max = Math.max(...data.map((d) => d.value), 1);
    const w = 640, h = 170, pad = 24, bw = (w - pad * 2) / data.length;
    const bars = data.map((d, i) => {
      const bh = Math.max(2, (d.value / max) * (h - 44));
      const x = pad + i * bw + bw * .16;
      const y = h - 26 - bh;
      return `<rect class="bar ${i === altIndex ? 'alt' : ''}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${(bw * .68).toFixed(1)}" height="${bh.toFixed(1)}" rx="6"><title>${esc(d.date)}: ${money(d.value)}</title></rect>
        <text class="chart-label" x="${(x + bw * .34).toFixed(1)}" y="${h - 8}" text-anchor="middle">${esc(prettyDate(d.date))}</text>`;
    }).join('');
    return `<svg class="chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="Ventas por día"><line class="axis" x1="${pad}" y1="${h - 26}" x2="${w - pad}" y2="${h - 26}"/>${bars}</svg>`;
  }

  function donut(items) {
    const total = sum(items, (i) => i.value) || 1;
    const colors = ['#08b5a6', '#f5b942', '#0b1220', '#64748b', '#16a34a', '#e5484d'];
    let acc = 0;
    const r = 42, c = 2 * Math.PI * r;
    const circles = items.map((it, i) => {
      const len = (it.value / total) * c;
      const el = `<circle cx="60" cy="60" r="${r}" fill="none" stroke="${colors[i % colors.length]}" stroke-width="16" stroke-dasharray="${len.toFixed(2)} ${(c - len).toFixed(2)}" stroke-dashoffset="${(-acc).toFixed(2)}"><title>${esc(it.method)}: ${money(it.value)}</title></circle>`;
      acc += len;
      return el;
    }).join('');
    return `<svg viewBox="0 0 120 120" width="120" height="120" role="img" aria-label="Mezcla de pagos">${circles}<text x="60" y="57" text-anchor="middle" font-size="11" fill="#64748b">TOTAL</text><text x="60" y="72" text-anchor="middle" font-size="12" font-weight="700">${num(total)}</text></svg>`;
  }

  /* ---------- vistas ---------- */
  const titles = {
    dashboard: ['Panel CEO', 'Indicadores, riesgo y pulso del negocio en una sola vista.'],
    pos: ['Punto de venta', 'Cobro rápido, multimoneda y sin depender de internet.'],
    cierre: ['Cierre de caja', 'Conteo guiado, descuadre y registro del turno.'],
    inventario: ['Inventario', 'Stock, mínimos y valorización en tiempo real.'],
    finanzas: ['Finanzas', 'Activos, pasivos, flujo de caja y proyección.'],
    turnos: ['Turnos y aporte', 'Desempeño por turno e incentivos transparentes.'],
    estados: ['Estados financieros', 'Balance, resultados y flujo de efectivo.'],
    datos: ['Datos y respaldo', 'Tus datos salen contigo: exporta, importa y restaura.']
  };

  function viewDashboard() {
    const today = todaySales();
    const byDay = salesByDay(7);
    const mix = paymentMix();
    const low = state.products.filter((p) => p.stock <= p.minStock);
    const top = [...state.products].sort((a, b) => b.stock * b.cost - a.stock * a.cost).slice(0, 4);
    const br = burnRunway();
    const topWorker = rankedShifts()[0];

    return `
      <div class="grid kpis">
        ${kpi('Ventas hoy', money(sum(today, (s) => s.total)), `${today.length} operaciones`, 'good')}
        ${kpi('Utilidad bruta', money(totalProfit()), `${Math.round((totalProfit() / (totalRevenue() || 1)) * 100)}% sobre ventas`, '')}
        ${kpi('Caja disponible', money(cashAvailable()), `Runway ${br.runway} días`, br.runway < 20 ? 'bad' : 'good')}
        ${kpi('Descuadre abierto', money(discrepancy()), openSales().length + ' ventas sin cerrar', discrepancy() === 0 ? 'good' : 'bad')}
        ${kpi('Patrimonio neto', money(netWorth()), `Activos ${money(assetsTotal())}`, '')}
        ${kpi('Mejor aporte', topWorker?.cashier || '—', `${scoreOf(topWorker || { components: {} })} pts · índice`, 'good')}
      </div>

      <div class="grid two" style="margin-top:16px">
        <div class="card">
          <div class="card-head"><div><h2>Ventas de los últimos 7 días</h2><p>Serie generada desde el registro local de ventas</p></div><span class="badge mint">Offline</span></div>
          ${chartBars(byDay, byDay.length - 1)}
        </div>
        <div class="stack">
          <div class="card">
            <div class="card-head"><div><h2>Mezcla de cobro</h2><p>Pagos combinados por método</p></div></div>
            <div class="row" style="align-items:flex-start">
              ${donut(mix)}
              <div style="flex:1;min-width:150px">
                ${mix.slice(0, 5).map((m) => `<div class="between" style="padding:4px 0"><small>${esc(m.method)}</small><strong>${num(m.value)}</strong></div>`).join('')}
              </div>
            </div>
          </div>
          <div class="card">
            <div class="card-head"><div><h2>Alertas</h2><p>Lo que requiere tu atención</p></div></div>
            ${low.length ? low.map((p) => `<div class="between" style="padding:6px 0"><span>${esc(p.name)}</span><span class="badge warn">Stock ${p.stock} · mín ${p.minStock}</span></div>`).join('') : '<p class="badge ok">Sin alertas de inventario</p>'}
            <div class="between" style="padding:6px 0"><span>Ventas sin cierre</span><span class="badge ${openSales().length ? 'warn' : 'ok'}">${openSales().length}</span></div>
          </div>
        </div>
      </div>

      <div class="grid two" style="margin-top:16px">
        <div class="card">
          <div class="card-head"><div><h2>Valor en inventario</h2><p>Principales líneas por valor de costo</p></div><span class="badge">${money(inventoryValue())}</span></div>
          ${top.map((p) => `<div style="margin-bottom:10px"><div class="between"><span>${esc(p.name)}</span><small>${money(p.stock * p.cost)}</small></div><div class="progress"><i style="width:${Math.min(100, Math.round((p.stock * p.cost / (top[0].stock * top[0].cost || 1)) * 100))}%"></i></div></div>`).join('')}
        </div>
        <div class="card">
          <div class="card-head"><div><h2>Acciones rápidas</h2><p>Flujo diario recomendado</p></div></div>
          <div class="grid" style="gap:8px">
            <button class="btn btn-mint" data-action="go-pos">Registrar una venta</button>
            <button class="btn btn-ghost" data-action="go-cierre">Hacer cierre de caja</button>
            <button class="btn btn-ghost" data-action="go-turnos">Revisar índice de aporte</button>
            <button class="btn btn-ghost" data-action="export-json">Descargar respaldo cifrable</button>
          </div>
        </div>
      </div>`;
  }

  function kpi(label, value, hint, tone) {
    return `<article class="card kpi"><div class="label">${esc(label)}</div><div class="value">${esc(value)}</div><div class="hint ${tone || ''}">${esc(hint)}</div></article>`;
  }

  function productGrid() {
    const q = ui.search.toLowerCase();
    const list = state.products.filter((p) => !q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q));
    if (!list.length) return '<div class="empty">No hay productos para esa búsqueda.</div>';
    return list.map((p) => `<button class="product" data-action="add-product" data-id="${p.id}">
      <strong>${esc(p.name)}</strong><span>${esc(p.sku)} · ${p.stock} ${esc(p.unit)}</span><b>${money(p.price)}</b>
    </button>`).join('');
  }

  function cartPanel() {
    const total = sum(ui.cart, (l) => l.price * l.qty);
    const lines = ui.cart.length ? ui.cart.map((l, i) => `
      <div class="cart-line">
        <div><strong>${esc(l.name)}</strong><br><small>${money(l.price)} c/u</small></div>
        <div class="qty"><button data-action="dec-qty" data-i="${i}" aria-label="Restar">−</button><strong>${l.qty}</strong><button data-action="inc-qty" data-i="${i}" aria-label="Sumar">+</button></div>
        <strong>${money(l.price * l.qty)}</strong>
        <button class="btn btn-sm btn-danger" data-action="remove-line" data-i="${i}">×</button>
      </div>`).join('') : '<div class="empty">Carrito vacío. Toca un producto.</div>';
    const payRows = METHODS.map((m) => `<div class="pay-row">
      <span>${esc(m.id)}${m.currency !== 'CUP' ? ` <small>(tasa ${m.rate} CUP)</small>` : ''}</span>
      <input type="number" min="0" step="0.01" id="pay_${m.id.replace(/\s/g, '_')}" data-pay="${m.id}" data-currency="${m.currency}" data-rate="${m.rate}" placeholder="0">
    </div>`).join('');

    const receipt = ui.lastReceipt ? `<div class="badge ok" style="margin-bottom:10px">Última venta ${esc(ui.lastReceipt.id)} · ${money(ui.lastReceipt.total)} · vuelto ${money(ui.lastReceipt.change)}</div>` : '';

    return `${receipt}
      <div class="field" style="margin-bottom:10px"><label for="pos-search">Buscar producto</label><input id="pos-search" data-input="search" value="${esc(ui.search)}" placeholder="Nombre o código"></div>
      <div id="product-grid" class="product-grid">${productGrid()}</div>
      <hr style="border:0;border-top:1px solid var(--line);margin:16px 0">
      <h3>Carrito</h3>
      <div id="cart-lines">${lines}</div>
      <h3 style="margin-top:14px">Formas de pago <small>(combinables)</small></h3>
      ${payRows}
      <div class="field" style="margin-top:10px"><label for="pos-cashier">Cajero</label><select id="pos-cashier">${CASHIER_NAMES.map((n) => `<option ${n === ui.cashier ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
      <div class="total-box"><div class="between"><span>Total a cobrar</span><strong class="big">${money(total)}</strong></div><small>Conversión USD/EUR/MLC con tasas configurables del demo.</small></div>
      <button class="btn btn-mint" style="width:100%;margin-top:12px" data-action="register-sale" ${ui.cart.length ? '' : 'disabled'}>Registrar venta</button>`;
  }

  function viewPOS() {
    return `<div class="grid two">
      <div class="card"><div class="card-head"><div><h2>Catálogo y carrito</h2><p>Venta rápida con pago combinado</p></div><span class="badge mint">${state.products.length} productos</span></div><div id="cart-panel">${cartPanel()}</div></div>
      <div class="card"><div class="card-head"><div><h2>Turno actual</h2><p>Contexto operativo del punto de venta</p></div></div>
        ${shiftContext()}
        <div class="card-head" style="margin-top:18px"><div><h3>Últimas ventas</h3></div></div>
        ${state.sales.slice(-5).reverse().map((s) => `<div class="between" style="padding:7px 0;border-bottom:1px dashed var(--line)"><div><strong>${esc(s.id)}</strong><br><small>${esc(s.cashier)} · ${esc(prettyDate(s.date))}</small></div><strong>${money(s.total)}</strong></div>`).join('')}
      </div>
    </div>`;
  }

  function shiftContext() {
    const open = openSales();
    return `<div class="grid" style="gap:8px">
      <div class="between"><span>Ventas sin cerrar</span><strong>${open.length}</strong></div>
      <div class="between"><span>Total esperado</span><strong>${money(sum(open, (s) => s.received))}</strong></div>
      <div class="between"><span>Cajero activo</span><strong>${esc(ui.cashier)}</strong></div>
      <div class="between"><span>Estado</span><span class="badge ${open.length ? 'warn' : 'ok'}">${open.length ? 'Caja abierta' : 'Listo para abrir'}</span></div>
    </div>`;
  }

  function viewCierre() {
    const open = openSales();
    const expectedCash = sum(open, (s) => sum(s.payments.filter((p) => p.method === 'Efectivo CUP'), (p) => p.cup));
    const digital = METHODS.filter((m) => m.id !== 'Efectivo CUP').map((m) => ({ m, value: sum(open, (s) => sum(s.payments.filter((p) => p.method === m.id), (p) => p.cup)) }));
    const denomInputs = DENOMS.map((d) => `<div class="field"><label>${money(d)}</label><input type="number" min="0" value="0" name="denom_${d}" data-denom="${d}"></div>`).join('');
    const result = ui.closeResult ? `<div class="card" style="margin-top:16px;border-color:${ui.closeResult.diff === 0 ? '#86efac' : '#fca5a5'}">
      <h2>Cierre registrado · ${esc(ui.closeResult.id)}</h2>
      <p>Esperado <strong>${money(ui.closeResult.expected)}</strong> · Contado <strong>${money(ui.closeResult.counted)}</strong> · Diferencia <strong>${money(ui.closeResult.diff)}</strong></p>
      <p style="margin-top:6px">Turno guardado con índice de aporte <strong>${ui.closeResult.score} pts</strong> para ${esc(ui.closeResult.cashier)}.</p>
    </div>` : '';

    return `<div class="grid two">
      <div class="card">
        <div class="card-head"><div><h2>Conteo de efectivo</h2><p>Por denominación, como en el mostrador</p></div></div>
        <form data-form="close-cash">
          <div class="form-grid">${denomInputs}</div>
          <h3 style="margin:16px 0 8px">Pagos digitales del turno</h3>
          <div class="form-grid">${digital.map(({ m, value }) => `<div class="field"><label>${esc(m.id)}</label><input type="number" min="0" step="0.01" name="pay_${m.id.replace(/\s/g, '_')}" value="${value}"></div>`).join('')}</div>
          <div class="form-grid" style="margin-top:14px">
            <div class="field"><label>Cajero</label><select name="cashier">${CASHIER_NAMES.map((n) => `<option ${n === ui.cashier ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
            <div class="field"><label>Horas del turno</label><input type="number" min="1" max="16" step="0.5" name="hours" value="6"></div>
          </div>
          <button class="btn btn-primary" style="margin-top:16px" ${open.length ? '' : 'disabled'}>Cerrar turno</button>
        </form>
      </div>
      <div class="stack">
        <div class="card">
          <div class="card-head"><div><h2>Lo esperado</h2><p>Ventas abiertas del turno</p></div><span class="badge warn">${open.length}</span></div>
          <div class="between"><span>Efectivo esperado</span><strong>${money(expectedCash)}</strong></div>
          <div class="between"><span>Digital esperado</span><strong>${money(sum(digital, (d) => d.value))}</strong></div>
          <div class="between"><span>Total esperado</span><strong>${money(sum(open, (s) => s.received))}</strong></div>
        </div>
        <div class="card"><div class="card-head"><div><h3>Consejo</h3></div></div><p class="hint">Cuenta primero el efectivo por denominación; luego confirma Transfermóvil y EnZona. El sistema calcula el descuadre antes de guardar.</p></div>
      </div>
    </div>${result}`;
  }

  function viewInventario() {
    return `<div class="grid two">
      <div class="card">
        <div class="card-head"><div><h2>Productos</h2><p>Stock dual y valorización</p></div><span class="badge">${money(inventoryValue())}</span></div>
        <table><thead><tr><th>Producto</th><th class="num">Precio</th><th class="num">Stock</th><th class="num">Mín.</th><th>Estado</th><th></th></tr></thead><tbody>
        ${state.products.map((p) => `<tr><td><strong>${esc(p.name)}</strong><br><small>${esc(p.sku)} · ${esc(p.unit)}</small></td><td class="num">${money(p.price)}</td><td class="num">${p.stock}</td><td class="num">${p.minStock}</td><td><span class="badge ${p.stock <= p.minStock ? 'bad' : p.stock <= p.minStock * 2 ? 'warn' : 'ok'}">${p.stock <= p.minStock ? 'Bajo mínimo' : 'OK'}</span></td><td class="num"><button class="btn btn-sm btn-ghost" data-action="stock-plus" data-id="${p.id}">+1</button></td></tr>`).join('')}
        </tbody></table>
      </div>
      <div class="card">
        <div class="card-head"><div><h2>Nuevo producto</h2><p>Se guarda en este dispositivo</p></div></div>
        <form data-form="add-product" class="form-grid">
          <div class="field" style="grid-column:1/-1"><label>Nombre</label><input name="name" required placeholder="Ej. Aceite 1 L"></div>
          <div class="field"><label>Código</label><input name="sku" placeholder="ACE-009"></div>
          <div class="field"><label>Unidad</label><input name="unit" value="unidad"></div>
          <div class="field"><label>Precio CUP</label><input type="number" min="0" name="price" required></div>
          <div class="field"><label>Costo CUP</label><input type="number" min="0" name="cost" required></div>
          <div class="field"><label>Stock inicial</label><input type="number" min="0" name="stock" value="0"></div>
          <div class="field"><label>Stock mínimo</label><input type="number" min="0" name="minStock" value="5"></div>
          <button class="btn btn-mint" style="grid-column:1/-1">Añadir producto</button>
        </form>
      </div>
    </div>`;
  }

  function viewFinanzas() {
    const tabs = [['patrimonio', 'Patrimonio'], ['flujo', 'Flujo de caja'], ['proyeccion', 'Proyección']];
    const br = burnRunway();
    return `<div class="card">
      <div class="card-head"><div><h2>Control financiero</h2><p>Activos, pasivos y liquidez con el mismo origen de datos del POS</p></div>
        <div class="row">${tabs.map(([id, label]) => `<button class="btn btn-sm ${ui.finTab === id ? 'btn-primary' : 'btn-ghost'}" data-action="fin-tab" data-tab="${id}">${label}</button>`).join('')}</div>
      </div>
      ${ui.finTab === 'patrimonio' ? finPatrimonio() : ui.finTab === 'flujo' ? finFlujo() : finProyeccion(br)}
    </div>`;
  }

  function finPatrimonio() {
    return `<div class="grid two">
      <div><h3>Activos</h3><table><thead><tr><th>Concepto</th><th>Tipo</th><th class="num">Valor</th></tr></thead><tbody>
        ${state.assets.map((a) => `<tr><td>${esc(a.name)}</td><td><span class="badge mint">${esc(a.type)}</span></td><td class="num">${money(a.value)}</td></tr>`).join('')}
        <tr><td>Inventario (calculado)</td><td><span class="badge mint">Activo corriente</span></td><td class="num">${money(inventoryValue())}</td></tr>
      </tbody><tfoot><tr><th colspan="2">Total activos</th><th class="num">${money(assetsTotal())}</th></tr></tfoot></table>
      <form data-form="add-asset" class="form-grid" style="margin-top:14px"><div class="field"><label>Activo</label><input name="name" required></div><div class="field"><label>Valor CUP</label><input type="number" min="0" name="value" required></div><button class="btn btn-sm btn-ghost" style="grid-column:1/-1">Añadir activo</button></form>
      </div>
      <div><h3>Pasivos</h3><table><thead><tr><th>Concepto</th><th>Vence</th><th class="num">Valor</th></tr></thead><tbody>
        ${state.liabilities.map((l) => `<tr><td>${esc(l.name)}</td><td>${esc(prettyDate(l.dueDate))}</td><td class="num">${money(l.value)}</td></tr>`).join('')}
      </tbody><tfoot><tr><th colspan="2">Total pasivos</th><th class="num">${money(liabilitiesTotal())}</th></tr></tfoot></table>
      <form data-form="add-liability" class="form-grid" style="margin-top:14px"><div class="field"><label>Pasivo</label><input name="name" required></div><div class="field"><label>Valor CUP</label><input type="number" min="0" name="value" required></div><button class="btn btn-sm btn-ghost" style="grid-column:1/-1">Añadir pasivo</button></form>
      <div class="total-box" style="margin-top:14px"><div class="between"><span>Patrimonio neto</span><strong class="big">${money(netWorth())}</strong></div></div>
      </div>
    </div>`;
  }

  function finFlujo() {
    return `<div class="grid two">
      <div><h3>Movimientos recientes</h3><table><thead><tr><th>Fecha</th><th>Categoría</th><th class="num">Monto</th></tr></thead><tbody>
        ${state.cashflows.slice().reverse().slice(0, 12).map((c) => `<tr><td>${esc(prettyDate(c.date))}</td><td><span class="badge ${c.type === 'in' ? 'ok' : 'warn'}">${c.type === 'in' ? 'Entrada' : 'Salida'}</span> ${esc(c.category)}</td><td class="num">${money(c.amount)}</td></tr>`).join('')}
      </tbody></table></div>
      <div><h3>Registrar movimiento</h3><form data-form="add-cashflow" class="form-grid">
        <div class="field"><label>Fecha</label><input type="date" name="date" value="${isoDate()}"></div>
        <div class="field"><label>Tipo</label><select name="type"><option value="in">Entrada</option><option value="out">Salida</option></select></div>
        <div class="field" style="grid-column:1/-1"><label>Categoría</label><input name="category" required placeholder="Compra, gasto, venta…"></div>
        <div class="field"><label>Monto CUP</label><input type="number" min="0" name="amount" required></div>
        <div class="field"><label>&nbsp;</label><button class="btn btn-sm btn-mint" style="width:100%">Añadir</button></div>
      </form></div>
    </div>`;
  }

  function finProyeccion(br) {
    const projection = [];
    for (let i = 1; i <= 7; i++) {
      const d = shiftDays(i);
      const plannedIn = sum(state.liabilities.filter((l) => l.dueDate === d), (l) => l.value);
      projection.push({ date: d, value: Math.max(0, br.avgOut + plannedIn) });
    }
    return `<div class="grid two">
      <div><h3>Proyección de egresos a 7 días</h3>${chartBars(projection)}</div>
      <div class="stack">
        <div class="kpis" style="grid-template-columns:repeat(2,1fr)">
          ${kpi('Salida diaria media', money(br.avgOut), 'Últimos 7 días', '')}
          ${kpi('Días de caja', String(br.runway), 'Estimación de supervivencia', br.runway < 20 ? 'bad' : 'good')}
        </div>
        <div class="card"><h3>Lectura para el dueño</h3><p class="hint" style="margin-top:8px">Si la salida media se mantiene, la liquidez actual cubre aproximadamente <strong>${br.runway} días</strong>. Registra tus pagos programados para afinar la proyección.</p></div>
      </div>
    </div>`;
  }

  function viewTurnos() {
    const ranked = rankedShifts();
    const pool = state.settings.incentivePool;
    return `<div class="grid two">
      <div class="card">
        <div class="card-head"><div><h2>Ranking de aporte</h2><p>Índice ponderado, no solo ventas brutas</p></div><span class="badge mint">Bolsa ${money(pool)}</span></div>
        <table><thead><tr><th>#</th><th>Trabajador</th><th>Fecha</th><th class="num">Puntos</th><th class="num">Incentivo sugerido</th></tr></thead><tbody>
        ${ranked.map((s, i) => { const sc = scoreOf(s); return `<tr><td>${i + 1}</td><td><strong>${esc(s.cashier)}</strong></td><td>${esc(prettyDate(s.date))}</td><td class="num"><span class="badge ${sc >= 90 ? 'ok' : sc >= 75 ? 'mint' : 'warn'}">${sc}</span></td><td class="num">${money(round(pool * sc / 100))}</td></tr>`; }).join('')}
        </tbody></table>
        <p class="hint" style="margin-top:10px">El sistema propone; el dueño revisa y aprueba antes de pagar. Nunca se ejecuta un pago automático.</p>
      </div>
      <div class="card">
        <div class="card-head"><div><h2>Desglose del índice</h2><p>Pesos configurables</p></div></div>
        ${ranked.slice(0, 3).map((s) => `<div style="margin-bottom:14px"><div class="between"><strong>${esc(s.cashier)} · ${esc(prettyDate(s.date))}</strong><span class="badge mint">${scoreOf(s)} pts</span></div>
          <div class="progress" style="margin:8px 0"><i style="width:${scoreOf(s)}%"></i></div>
          <div class="row">${Object.keys(state.settings.weights).map((k) => `<small>${esc(k)} ${s.components[k]}</small>`).join(' · ')}</div>
        </div>`).join('')}
      </div>
    </div>`;
  }

  function viewEstados() {
    const ingresos = totalRevenue();
    const cogs = sum(state.sales, (s) => sum(s.items, (l) => l.cost * l.qty));
    const gross = ingresos - cogs;
    const gastos = sum(state.cashflows.filter((c) => c.type === 'out'), (c) => c.amount);
    const net = gross - gastos;
    const inflow = sum(state.cashflows.filter((c) => c.type === 'in'), (c) => c.amount);
    const outflow = sum(state.cashflows.filter((c) => c.type === 'out'), (c) => c.amount);

    return `<div class="grid three">
      <div class="card"><div class="card-head"><h2>Balance general</h2></div>
        ${statementRow('Activos corrientes', assetsTotal())}
        ${statementRow('Pasivos', liabilitiesTotal())}
        ${statementRow('Patrimonio neto', netWorth(), true)}
      </div>
      <div class="card"><div class="card-head"><h2>Estado de resultados</h2></div>
        ${statementRow('Ingresos por ventas', ingresos)}
        ${statementRow('Costo de ventas', -cogs)}
        ${statementRow('Utilidad bruta', gross, true)}
        ${statementRow('Gastos operativos', -gastos)}
        ${statementRow('Utilidad neta estimada', net, true)}
      </div>
      <div class="card"><div class="card-head"><h2>Flujo de efectivo</h2></div>
        ${statementRow('Entradas', inflow)}
        ${statementRow('Salidas', -outflow)}
        ${statementRow('Flujo neto', inflow - outflow, true)}
        ${statementRow('Efectivo disponible', cashAvailable(), true)}
      </div>
    </div>
    <div class="card" style="margin-top:16px"><div class="card-head"><div><h2>Exportar para tu contador</h2><p>Formatos abiertos, sin envío automático a terceros</p></div></div>
      <div class="row"><button class="btn btn-ghost" data-action="export-json">JSON completo</button><button class="btn btn-ghost" data-action="export-csv">CSV de ventas</button><button class="btn btn-ghost" data-action="export-balances">CSV de balances</button></div>
    </div>`;
  }

  function statementRow(label, value, strong = false) {
    return `<div class="between" style="padding:8px 0;border-bottom:1px dashed var(--line)"><span${strong ? ' style="font-weight:700"' : ''}>${esc(label)}</span><strong style="color:${value < 0 ? 'var(--red)' : 'inherit'}">${money(value)}</strong></div>`;
  }

  function viewDatos() {
    return `<div class="grid two">
      <div class="card"><div class="card-head"><div><h2>Tus datos, bajo control</h2><p>Exporta, importa o reinicia la demo</p></div><span class="badge mint">Local</span></div>
        <div class="grid" style="gap:10px">
          <button class="btn btn-primary" data-action="export-json">Descargar copia JSON completa</button>
          <button class="btn btn-ghost" data-action="import-json">Importar copia JSON</button>
          <button class="btn btn-ghost" data-action="export-csv">Descargar ventas en CSV</button>
          <button class="btn btn-danger" data-action="reset-demo">Restablecer datos de ejemplo</button>
        </div>
        <p class="hint demo-only" style="margin-top:14px">La demo guarda en <code>localStorage</code> de este navegador. No envía información a ningún servidor. En producción, el respaldo se cifra con llaves del dueño.</p>
        <p class="hint final-only" style="margin-top:14px">La versión final guarda en SQLite cifrado en el dispositivo. El <strong>Nodo del Dueño</strong> sincroniza por LAN o HTTPS con las llaves del propietario; las exportaciones abiertas siguen disponibles para tu contador.</p>
      </div>
      <div class="card"><div class="card-head"><div><h2>Estado técnico</h2><p>Listo para instalación como PWA</p></div></div>
        <div class="between"><span>Registros de venta</span><strong>${state.sales.length}</strong></div>
        <div class="between"><span>Productos</span><strong>${state.products.length}</strong></div>
        <div class="between"><span>Turnos</span><strong>${state.shifts.length}</strong></div>
        <div class="between"><span>Service worker</span><strong id="sw-status">${'serviceWorker' in navigator ? 'Disponible' : 'No disponible'}</strong></div>
        <div class="between"><span>Tamaño aproximado</span><strong>${Math.round(JSON.stringify(state).length / 1024)} KB</strong></div>
        <div class="card-head" style="margin-top:18px"><div><h3>Contacto amdev</h3></div></div>
        <small>Alex Moreno · amdev web developer + AI<br>alexmmesa2008@gmail.com · +5354601850</small>
      </div>
    </div>`;
  }

  const views = { dashboard: viewDashboard, pos: viewPOS, cierre: viewCierre, inventario: viewInventario, finanzas: viewFinanzas, turnos: viewTurnos, estados: viewEstados, datos: viewDatos };

  function route() {
    const hash = location.hash.replace(/^#\/?/, '');
    if (hash === 'riesgo' || hash === 'flujo' || hash === 'patrimonio') {
      ui.finTab = hash === 'riesgo' ? 'proyeccion' : hash === 'flujo' ? 'flujo' : 'patrimonio';
      return 'finanzas';
    }
    return views[hash] ? hash : 'dashboard';
  }

  function render() {
    const r = route();
    let [title, subtitle] = titles[r];
    if (r === 'finanzas' && ui.finTab === 'proyeccion') {
      title = 'Riesgo y proyección';
      subtitle = 'Liquidez, egresos previstos y señales de alerta.';
    }
    const isFinal = document.documentElement.dataset.finoraMode === 'final';
    $('#page-title').textContent = title;
    $('#page-subtitle').textContent = subtitle + (isFinal ? ' · producto final' : ' · demo');
    const activeHash = location.hash || '#/dashboard';
    let activeLink = null;
    $$('.nav a').forEach((a) => {
      const href = a.getAttribute('href');
      const financial = ['#/finanzas', '#/riesgo', '#/flujo', '#/patrimonio'].includes(href);
      const active = r === 'finanzas' && financial
        ? href === (ui.finTab === 'proyeccion' ? '#/riesgo' : ui.finTab === 'flujo' ? '#/flujo' : '#/finanzas')
        : href === activeHash && a.dataset.nav === r;
      a.classList.toggle('active', active);
      if (active) activeLink = a;
    });
    if (activeLink) {
      const group = activeLink.closest('details.menu-drop');
      if (group) group.open = true;
    }
    $('#view').innerHTML = views[r]();
    $('.sidebar').classList.remove('open');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  /* ---------- acciones ---------- */
  const actions = {
    'toggle-menu': () => $('.sidebar').classList.toggle('open'),
    'go-pos': () => { location.hash = '#/pos'; },
    'go-cierre': () => { location.hash = '#/cierre'; },
    'go-turnos': () => { location.hash = '#/turnos'; },
    'add-product': (el) => {
      const p = state.products.find((x) => x.id === el.dataset.id);
      if (!p) return;
      const line = ui.cart.find((l) => l.productId === p.id);
      if (line) line.qty++;
      else ui.cart.push({ productId: p.id, name: p.name, qty: 1, price: p.price, cost: p.cost });
      $('#cart-panel').innerHTML = cartPanel();
      toast(`${p.name} añadido`);
    },
    'inc-qty': (el) => { ui.cart[Number(el.dataset.i)].qty++; refreshCart(); },
    'dec-qty': (el) => { const l = ui.cart[Number(el.dataset.i)]; l.qty--; if (l.qty <= 0) ui.cart.splice(Number(el.dataset.i), 1); refreshCart(); },
    'remove-line': (el) => { ui.cart.splice(Number(el.dataset.i), 1); refreshCart(); },
    'register-sale': () => {
      if (!ui.cart.length) return toast('Añade productos primero');
      const cashierEl = $('#pos-cashier');
      if (cashierEl) ui.cashier = cashierEl.value;
      const payments = METHODS.map((m) => {
        const input = document.querySelector(`[data-pay="${m.id}"]`);
        const original = Number(input?.value) || 0;
        const cup = round(original * m.rate);
        return original > 0 ? { method: m.id, currency: m.currency, rate: m.rate, original, cup } : null;
      }).filter(Boolean);
      const total = sum(ui.cart, (l) => l.price * l.qty);
      const received = sum(payments, (p) => p.cup);
      if (received + 1 < total) return toast(`Faltan ${money(total - received)} por cobrar`);
      const sale = {
        id: `s${Date.now().toString(36)}`, date: isoDate(), cashier: ui.cashier,
        items: ui.cart.map((l) => ({ ...l })), total,
        profit: sum(ui.cart, (l) => (l.price - l.cost) * l.qty),
        payments, received, change: round(received - total), closed: false
      };
      state.sales.push(sale);
      ui.cart.forEach((l) => { const p = state.products.find((x) => x.id === l.productId); if (p) p.stock = Math.max(0, p.stock - l.qty); });
      ui.lastReceipt = sale;
      ui.cart = [];
      save();
      $('#cart-panel').innerHTML = cartPanel();
      toast(`Venta ${sale.id} registrada`);
    },
    'fin-tab': (el) => { ui.finTab = el.dataset.tab; render(); },
    'stock-plus': (el) => { const p = state.products.find((x) => x.id === el.dataset.id); if (p) { p.stock++; save(); render(); toast('Stock actualizado'); } },
    'export-json': () => { download(`finora-respaldo-${isoDate()}.json`, JSON.stringify(state, null, 2)); toast('Copia JSON descargada'); },
    'export-csv': () => {
      const head = 'id;fecha;cajero;total;utilidad;metodos\n';
      const rows = state.sales.map((s) => [s.id, s.date, s.cashier, s.total, s.profit, s.payments.map((p) => `${p.method}:${p.cup}`).join('|')].join(';')).join('\n');
      download(`finora-ventas-${isoDate()}.csv`, head + rows, 'text/csv'); toast('CSV de ventas descargado');
    },
    'export-balances': () => {
      const rows = [['concepto', 'valor'], ['activos', assetsTotal()], ['pasivos', liabilitiesTotal()], ['patrimonio_neto', netWorth()], ['ingresos', totalRevenue()], ['utilidad_bruta', totalProfit()], ['efectivo', cashAvailable()]].map((r) => r.join(';')).join('\n');
      download(`finora-balances-${isoDate()}.csv`, rows, 'text/csv'); toast('CSV de balances descargado');
    },
    'import-json': () => $('#import-file').click(),
    'reset-demo': () => {
      if (!confirm('¿Restablecer todos los datos de ejemplo?')) return;
      state = seed(); ui.cart = []; ui.lastReceipt = null; ui.closeResult = null; save(); render(); toast('Demo restablecida');
    },
    'change-cashier': (el) => { ui.cashier = el.value; }
  };

  function refreshCart() { if ($('#cart-panel')) $('#cart-panel').innerHTML = cartPanel(); }

  /* ---------- formularios ---------- */
  const forms = {
    'close-cash': (form) => {
      const open = openSales();
      if (!open.length) return toast('No hay ventas abiertas');
      const cash = DENOMS.reduce((acc, d) => acc + d * numVal(form, `denom_${d}`), 0);
      const digitalKeys = METHODS.filter((m) => m.id !== 'Efectivo CUP').map((m) => `pay_${m.id.replace(/\s/g, '_')}`);
      const digital = digitalKeys.reduce((acc, k) => acc + numVal(form, k), 0);
      const counted = round(cash + digital);
      const expected = round(sum(open, (s) => s.received));
      const cashier = val(form, 'cashier');
      const hours = numVal(form, 'hours') || 6;
      const comps = {
        sales: Math.min(100, Math.round(sum(open, (s) => s.total) / 22)),
        margin: Math.min(100, Math.round((sum(open, (s) => s.profit) / (sum(open, (s) => s.total) || 1)) * 220)),
        cash: counted === expected ? 100 : Math.max(0, 100 - Math.round((Math.abs(counted - expected) / (expected || 1)) * 400)),
        productivity: Math.min(100, Math.round((open.length / hours) * 28)),
        stock: Math.max(40, 100 - state.products.filter((p) => p.stock <= p.minStock).length * 12),
        quality: counted === expected ? 96 : 78
      };
      const shift = { id: `t${Date.now().toString(36)}`, date: isoDate(), cashier, hours, netSales: expected, components: comps };
      state.shifts.push(shift);
      open.forEach((s) => { s.closed = true; });
      ui.closeResult = { id: shift.id, expected, counted, diff: round(counted - expected), cashier, score: scoreOf(shift) };
      save(); render(); toast('Cierre guardado e índice calculado');
    },
    'add-product': (form) => {
      state.products.push({ id: uid('p'), name: val(form, 'name'), sku: val(form, 'sku') || `P-${state.products.length + 1}`, price: numVal(form, 'price'), cost: numVal(form, 'cost'), stock: numVal(form, 'stock'), minStock: numVal(form, 'minStock'), unit: val(form, 'unit') || 'unidad' });
      save(); render(); toast('Producto añadido');
    },
    'add-asset': (form) => { state.assets.push({ id: uid('a'), name: val(form, 'name'), type: 'Otro', value: numVal(form, 'value') }); save(); render(); toast('Activo añadido'); },
    'add-liability': (form) => { state.liabilities.push({ id: uid('l'), name: val(form, 'name'), type: 'Otro', value: numVal(form, 'value'), dueDate: shiftDays(30) }); save(); render(); toast('Pasivo añadido'); },
    'add-cashflow': (form) => { state.cashflows.push({ id: uid('cf'), date: val(form, 'date') || isoDate(), type: val(form, 'type'), category: val(form, 'category'), amount: numVal(form, 'amount') }); save(); render(); toast('Movimiento registrado'); }
  };

  /* ---------- eventos globales ---------- */
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-action]');
    if (!el || el.disabled) return;
    const fn = actions[el.dataset.action];
    if (fn) { e.preventDefault(); fn(el, e); }
  });
  document.addEventListener('input', (e) => {
    const el = e.target;
    if (el.dataset.input === 'search') {
      ui.search = el.value;
      const grid = $('#product-grid');
      if (grid) grid.innerHTML = productGrid();
    }
  });
  document.addEventListener('change', (e) => {
    if (e.target.id === 'cashier-select') actions['change-cashier'](e.target);
  });
  document.addEventListener('submit', (e) => {
    const form = e.target.closest('form[data-form]');
    if (!form) return;
    e.preventDefault();
    forms[form.dataset.form]?.(form);
  });
  window.addEventListener('hashchange', render);
  document.addEventListener('finora:mode', render);
  $('#import-file').addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result);
        if (!data?.meta || !Array.isArray(data.products)) throw new Error('Formato inválido');
        state = data; save(); render(); toast('Copia importada');
      } catch (err) { toast('No se pudo importar: ' + err.message); }
    };
    reader.readAsText(file);
    e.target.value = '';
  });

  /* ---------- arranque ---------- */
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
  if (!location.hash) location.hash = '#/dashboard';
  render();
  window.__finora = { get state() { return state; }, save, render, seed };
})();
