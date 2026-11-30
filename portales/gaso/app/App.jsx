/*
 * ISDE · Entregable web
 * Desarrollado por: Alejandro Moreno Mesa (alias amdev)
 * Teléfono: +5354601850 · Correo: alexmmesa2008@gmail.com
 * Propiedad y autoría: ISDE / Grupo Empresarial del Reciclaje · 2026
 *
 * Cliente React sin build: se ejecuta con Babel standalone desde archivos
 * locales. Comunica con el backend PHP exclusivamente por JSON (/api/v1).
 */

const React = window.React;
const { useState, useEffect, useCallback, useMemo } = React;
const api = window.GASO.api;
const CFG = window.GASO.CONFIG;

/* ----------------------------- utilidades ------------------------------ */

function num(value, digits) {
  // DataTable pasa (valor, fila) a las funciones render. Si alguien usa
  // num directamente como render, "digits" sería la fila y toLocaleString
  // lanzaría RangeError. Normalizamos cualquier valor inválido a 2.
  const d = Number.isInteger(digits) && digits >= 0 && digits <= 20 ? digits : 2;
  const n = Number(value || 0);
  return isFinite(n) ? n.toLocaleString('es-ES', {
    minimumFractionDigits: d,
    maximumFractionDigits: d,
  }) : '0.00';
}
function money(value) { return num(value, 2) + ' CUP'; }
function fmtDate(value) {
  if (!value) return '—';
  const d = new Date(String(value).replace(' ', 'T'));
  return isNaN(d.getTime()) ? String(value) : d.toLocaleString('es-ES', {
    year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit',
  });
}
function toCSV(rows, columns) {
  const safe = (v) => {
    const s = String(v === null || v === undefined ? '' : v);
    return /^[=+\-@\t\r]/.test(s) ? "'" + s : s;
  };
  const esc = (v) => '"' + safe(v).replace(/"/g, '""') + '"';
  const head = columns.map((c) => esc(c.label)).join(';');
  const body = rows.map((r) => columns.map((c) => esc(r[c.name])).join(';')).join('\r\n');
  return '\ufeff' + head + '\r\n' + body;
}
function downloadCSV(filename, content) {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function msgError(e) { return e && e.message ? e.message : String(e || 'Error desconocido'); }
function applyApiError(e, setError, setFieldErrors) {
  setError(msgError(e));
  if (setFieldErrors && e && e.fields && typeof e.fields === 'object') setFieldErrors(e.fields);
}
function mezclarColor(color, destino, peso) {
  // Para derivar --gaso-accent-soft a partir del color elegido en la consola.
  const a = /^#([0-9a-f]{6})$/i.exec(String(color || ''));
  const b = /^#([0-9a-f]{6})$/i.exec(String(destino || ''));
  if (!a || !b) return '#dff3f0';
  const ch = (x, i) => parseInt(x.slice(i, i + 2), 16);
  const mix = (i) => Math.round(ch(a[1], i) * (1 - peso) + ch(b[1], i) * peso)
    .toString(16).padStart(2, '0');
  return '#' + mix(0) + mix(2) + mix(4);
}

/* ------------------------------- piezas -------------------------------- */

function Loading(props) {
  return <div className="gaso-empty"><span className="spinner-border spinner-border-sm me-2" style={{color:'var(--gaso-accent)'}} />{props.text || 'Cargando…'}</div>;
}
function Empty(props) {
  return <div className="gaso-empty"><div style={{fontSize:'1.5rem',marginBottom:'.35rem'}}>∅</div>{props.children || 'No hay registros todavía.'}</div>;
}
function AlertBox(props) {
  if (!props.message) return null;
  return <div className={'alert alert-' + (props.kind || 'info') + ' py-2 px-3 mb-3'} role="alert">{props.message}</div>;
}
function PageHeader(props) {
  return <div className="gaso-pagehead d-flex flex-wrap justify-content-between align-items-end gap-3 mb-3">
    <div>
      <h1>{props.title}</h1>
      {props.subtitle && <p>{props.subtitle}</p>}
    </div>
    <div className="gaso-toolbar no-print">{props.actions}</div>
  </div>;
}
function Kpi(props) {
  return <div className={props.col || 'col-6 col-xl-3'}>
    <div className="gaso-card gaso-kpi">
      <div className="label">{props.label}</div>
      <div className="value">{props.value}</div>
      {props.note && <div className="note">{props.note}</div>}
    </div>
  </div>;
}
function Badge(props) {
  const t = String(props.children || '');
  const known = ['borrador', 'aprobado', 'exportado', 'rechazado', 'declarado', 'consultado', 'activa', 'anulada'];
  const cls = known.indexOf(t.toLowerCase()) >= 0 ? t.toLowerCase() : '';
  return <span className={'gaso-badge ' + cls}>{t}</span>;
}
function Field(props) {
  const f = props.field;
  const id = 'f_' + f.name;
  const invalid = props.error ? ' is-invalid' : '';
  const common = { className: (f.type === 'select' ? 'form-select' : 'form-control') + invalid, id: id, name: f.name, value: props.value === null || props.value === undefined ? '' : props.value, onChange: props.onChange, disabled: props.disabled, required: !!f.required };
  let control;
  if (f.type === 'textarea') {
    control = <textarea {...common} rows={f.rows || 2} />;
  } else if (f.type === 'select') {
    control = <select {...common}>
      <option value="">— seleccione —</option>
      {(f.options || []).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>;
  } else if (f.type === 'checkbox') {
    control = <input id={id} name={f.name} type="checkbox" className={'form-check-input' + invalid} checked={!!props.value} onChange={(e) => props.onChange({ target: { name: f.name, value: e.target.checked } })} disabled={props.disabled} />;
  } else {
    control = <input {...common} type={f.type || 'text'} step={f.step || undefined} min={f.min} max={f.max} maxLength={f.maxLength} placeholder={f.placeholder || ''} autoComplete={f.autoComplete} />;
  }
  return <div className={f.type === 'checkbox' ? 'form-check mb-3' : 'mb-3'}>
    {f.type === 'checkbox'
      ? <>{control}<label className="form-check-label" htmlFor={id}>{f.label}{f.required && <span className="text-danger"> *</span>}</label></>
      : <><label className="form-label small fw-semibold" htmlFor={id}>{f.label}{f.required && <span className="text-danger"> *</span>}</label>{control}</>}
    {f.hint && !props.error && <div className="form-text small">{f.hint}</div>}
    {props.error && <div className="invalid-feedback d-block small">{props.error}</div>}
  </div>;
}
function FormButtons(props) {
  return <div className="d-flex gap-2 mt-3 no-print">
    <button type="submit" className="btn btn-accent" disabled={props.busy}>{props.busy ? 'Guardando…' : (props.saveLabel || 'Guardar')}</button>
    <button type="button" className="btn btn-outline-secondary" onClick={props.onCancel} disabled={props.busy}>Cancelar</button>
  </div>;
}
function DataTable(props) {
  return <div className="table-responsive gaso-table-wrap">
    <table className="table table-sm table-hover gaso-table mb-0 align-middle">
      <thead><tr>{props.columns.map((c) => <th key={c.name}>{c.label}</th>)}{props.actions && <th className="text-end no-print">Acciones</th>}</tr></thead>
      <tbody>
        {props.rows.length === 0
          ? <tr><td colSpan={props.columns.length + (props.actions ? 1 : 0)}><Empty>{props.emptyText}</Empty></td></tr>
          : props.rows.map((row, i) => <tr key={row.id || i}>
              {props.columns.map((c) => <td key={c.name}>{c.render ? c.render(row[c.name], row) : (row[c.name] === null || row[c.name] === undefined || row[c.name] === '' ? '—' : String(row[c.name]))}</td>)}
              {props.actions && <td className="text-end no-print">{props.actions(row)}</td>}
            </tr>)}
      </tbody>
    </table>
  </div>;
}

/* -------------------------------- login -------------------------------- */

function LoginView(props) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const data = await api.login(username, password, props.app.session.csrf);
      props.app.setSession(data);
      props.app.notify('Sesión iniciada correctamente.');
    } catch (err) { setError(msgError(err)); }
    finally { setBusy(false); }
  }

  return <div className="gaso-login">
    <div className="gaso-login-grid">
      <section className="gaso-login-hero">
        <div className="gaso-eyebrow">ISDE / Grupo Empresarial del Reciclaje</div>
        <h1>Control de <span>combustible</span> con trazabilidad real.</h1>
        <p>Gaso centraliza vehículos, conductores, tarjetas, recargas y consumos. Cada movimiento pasa por contrato canónico y aprobación humana antes de alimentar el tablero.</p>
        <div className="gaso-login-points">
          <div className="gaso-login-point"><i>✓</i><div><strong>Sin PAN ni secretos en cliente.</strong><div className="gaso-muted small">Solo últimos 4 dígitos, tokens y auditoría.</div></div></div>
          <div className="gaso-login-point"><i>✓</i><div><strong>Compuerta canónica.</strong><div className="gaso-muted small">Los borradores no contaminan el tablero hasta aprobarse.</div></div></div>
          <div className="gaso-login-point"><i>✓</i><div><strong>Operación multiempresa.</strong><div className="gaso-muted small">Sesión, tenant activo, roles y bitácora.</div></div></div>
        </div>
      </section>
      <form className="gaso-login-card" onSubmit={submit}>
        <div className="mb-4">
          <div className="gaso-brand">Gaso<span>.</span></div>
          <div className="gaso-muted small mt-2">Acceso seguro a la plataforma web</div>
        </div>
        <h2 className="h5 mb-3">Iniciar sesión</h2>
        <AlertBox message={error} kind="danger" />
        <div className="mb-3">
          <label className="form-label small fw-semibold" htmlFor="login-user">Usuario</label>
          <input id="login-user" className="form-control" autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} required />
        </div>
        <div className="mb-3">
          <label className="form-label small fw-semibold" htmlFor="login-pass">Contraseña</label>
          <input id="login-pass" className="form-control" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </div>
        <button type="submit" className="btn btn-accent w-100" disabled={busy}>{busy ? 'Entrando…' : 'Entrar'}</button>
        {CFG.DEMO && <div className="form-text mt-3">Acceso local de demostración: <code>admin</code> / <code>Demo1234!</code></div>}
        <div className="gaso-muted small mt-4">Desarrollado por <strong>{CFG.OWNER}</strong><br />{CFG.CONTACT}</div>
      </form>
    </div>
  </div>;
}

/* -------------------------------- panel -------------------------------- */

function DashboardView(props) {
  const app = props.app;
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try { setData(await api.dashboard()); }
    catch (e) { setError(msgError(e)); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  if (loading) return <Loading />;
  if (error) return <AlertBox message={error} kind="danger" />;
  const t = data.totales || {};
  const kpis = [
    { label: 'Aprobados', value: String(t.movimientos_aprobados || 0), note: 'Compuerta humana canónica', col:'col-6 col-xl-3' },
    { label: 'Litros aprobados', value: num(t.litros_aprobados, 2) + ' L', note: 'Solo aprobados/exportados', col:'col-6 col-xl-3' },
    { label: 'Importe aprobado', value: money(t.importe_aprobado), note: 'Cifras del tablero ISDE', col:'col-6 col-xl-3' },
    { label: 'Pendientes', value: data.pendientes < 0 ? '—' : String(data.pendientes), note: data.pendientes < 0 ? 'Migración P2 pendiente' : 'Fuera del tablero', col:'col-6 col-xl-3' },
  ];
  const op = [
    { label:'Vehículos', value:String(t.vehiculos||0) }, { label:'Tarjetas', value:String(t.tarjetas||0) },
    { label:'Conductores', value:String(t.conductores||0) }, { label:'Tasa USD', value:data.tasa ? num(data.tasa.rate,4) : 'Sin tasa' },
  ];

  return <>
    <PageHeader title="Panel de control"
      subtitle={'Empresa: ' + (app.session.empresa ? app.session.empresa.name : 'sin seleccionar') + ' · ' + data.contrato}
      actions={<>
        <button className="btn btn-outline-secondary btn-sm" onClick={load}>Actualizar</button>
        <button className="btn btn-accent btn-sm" onClick={() => app.go('consumos-nuevo')}>+ Registrar repostaje</button>
      </>} />
    {!app.session.empresa && <AlertBox kind="warning" message="Seleccione una empresa activa en la cabecera antes de registrar movimientos." />}
    {data.pendientes > 0 && <AlertBox kind="warning" message={data.pendientes + ' movimiento(s) en borrador esperan aprobación humana en Canónica.'} />}
    <div className="row g-3 mb-3">{kpis.map((k) => <Kpi key={k.label} {...k} />)}</div>
    <div className="gaso-stat-strip mb-4">
      {op.map((o) => <div className="gaso-stat" key={o.label}><div className="k">{o.label}</div><div className="v">{o.value}</div></div>)}
      <div className="gaso-stat"><div className="k">Última aprobación</div><div className="v" style={{fontSize:'.95rem'}}>{data.ultima_aprobacion ? fmtDate(data.ultima_aprobacion) : '—'}</div></div>
    </div>
    <div className="gaso-split">
      <div className="gaso-card p-3">
        <h2 className="gaso-section-title mb-3">Últimos repostajes <span className="gaso-muted fw-normal small">· operación</span></h2>
        <DataTable
          columns={[
            { name: 'transacted_at', label: 'Fecha', render: fmtDate },
            { name: 'plate_number', label: 'Vehículo' },
            { name: 'liters', label: 'Litros', render: (v) => num(v) },
            { name: 'amount_foreign', label: 'Importe divisa', render: (v, r) => num(v) + ' ' + (r.currency_code || '') },
            { name: 'amount_local', label: 'Equivalente CUP', render: (v) => money(v) },
            { name: 'data_origin', label: 'Origen', render: (v) => <Badge>{v}</Badge> },
          ]}
          rows={data.ultimos || []}
          emptyText="Aún no hay repostajes registrados." />
      </div>
      <div className="gaso-card p-3">
        <h2 className="gaso-section-title mb-3">Flujo de trabajo</h2>
        <div className="d-grid gap-2">
          <div className="gaso-card-soft p-3"><div className="fw-bold mb-1">1. Registrar</div><div className="gaso-help">Cargue repostajes, asignaciones o recargas. El movimiento entra como borrador/operativo según el flujo.</div></div>
          <div className="gaso-card-soft p-3"><div className="fw-bold mb-1">2. Aprobar</div><div className="gaso-help">En <span className="gaso-kbd">Canónica</span>, un admin aprueba con referencia escrita. Sin referencia no hay paso al tablero.</div></div>
          <div className="gaso-card-soft p-3"><div className="fw-bold mb-1">3. Analizar</div><div className="gaso-help">El panel y reportes usan datos aprobados/exportados. Para inspección rápida, use la Consola de control &gt; Vistas BD.</div></div>
        </div>
      </div>
    </div>
    <div className="row g-3 mt-3">
      <div className="col-md-6"><div className="gaso-card p-3">
        <h2 className="gaso-section-title mb-1">Aportes por moneda</h2>
        <div className="gaso-help mb-3">Solo movimientos canónicos aprobados/exportados.</div>
        <DataTable
          columns={[
            { name: 'currency_code', label: 'Moneda' },
            { name: 'movimientos', label: 'Movimientos', render: (v) => String(v || 0) },
            { name: 'litros', label: 'Litros', render: (v) => num(v) },
            { name: 'importe_cup', label: 'Importe CUP', render: (v) => money(v) },
          ]}
          rows={data.por_moneda || []}
          emptyText="Aún no hay aportes aprobados por moneda." />
      </div></div>
      <div className="col-md-6"><div className="gaso-card p-3">
        <h2 className="gaso-section-title mb-1">Tarjetas por tipo y moneda</h2>
        <div className="gaso-help mb-3">Clasificación operativa de la flota de tarjetas activa.</div>
        <DataTable
          columns={[
            { name: 'tipo', label: 'Tipo' },
            { name: 'currency_code', label: 'Moneda' },
            { name: 'tarjetas', label: 'Tarjetas', render: (v) => String(v || 0) },
            { name: 'saldo', label: 'Saldo', render: (v, r) => num(v) + ' ' + (r.currency_code || '') },
          ]}
          rows={data.por_tipo_tarjeta || []}
          emptyText="No hay tarjetas activas clasificadas." />
      </div></div>
    </div>
  </>;
}

/* ------------------------ asignaciones y consumos ----------------------- */

function MovimientoForm(props) {
  const app = props.app;
  const kind = props.kind;
  const esConsumo = kind === 'transactions';
  const [catalogs, setCatalogs] = useState(null);
  const [allocations, setAllocations] = useState([]);
  const [form, setForm] = useState({
    vehicle_id: '', driver_id: '', card_id: '', liters: '', amount_foreign: '',
    currency_code: 'CUP', exchange_rate: '', odometer_reading: '', station: '',
    allocation_id: '', notes: '',
  });
  const [error, setError] = useState('');
  const [okMsg, setOkMsg] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let alive = true;
    api.catalogs().then((c) => { if (alive) setCatalogs(c); }).catch((e) => { if (alive) setError(msgError(e)); });
    if (kind === 'transactions') {
      api.list('allocations').then((r) => { if (alive) setAllocations(r.items || []); }).catch(() => {});
    }
    return () => { alive = false; };
  }, [kind, props.refreshKey]);

  const [fieldErrors, setFieldErrors] = useState({});
  const rate = (catalogs && (catalogs.rates || []).find((r) => r.currency_code === form.currency_code)) || null;

  function change(e) {
    const name = e.target.name;
    const value = e.target.value;
    setForm((f) => {
      const next = Object.assign({}, f, { [name]: value });
      if (name === 'card_id') {
        const card = (catalogs && catalogs.cards || []).find((c) => String(c.id) === String(value));
        if (card) next.currency_code = card.currency_code || 'CUP';
      }
      return next;
    });
    if (fieldErrors[name]) setFieldErrors((fe) => { const n = Object.assign({}, fe); delete n[name]; return n; });
  }

  function validateMovimiento() {
    const errs = {};
    if (!form.vehicle_id) errs.vehicle_id = 'Seleccione un vehículo.';
    if (!form.driver_id) errs.driver_id = 'Seleccione un conductor.';
    if (!form.card_id) errs.card_id = 'Seleccione una tarjeta.';
    if (!form.liters || Number(form.liters) <= 0) errs.liters = 'Litros debe ser mayor que 0.';
    if (form.amount_foreign === '' || Number(form.amount_foreign) < 0) errs.amount_foreign = 'Importe inválido.';
    if (form.exchange_rate && Number(form.exchange_rate) <= 0) errs.exchange_rate = 'Tasa inválida.';
    if (form.odometer_reading && Number(form.odometer_reading) < 0) errs.odometer_reading = 'Odómetro inválido.';
    return errs;
  }
  async function submit(e) {
    e.preventDefault();
    setError(''); setOkMsg('');
    const errs = validateMovimiento();
    setFieldErrors(errs);
    if (Object.keys(errs).length) { setError('Revise los campos marcados.'); return; }
    setBusy(true);
    const body = Object.assign({}, form, { csrf: app.session.csrf });
    Object.keys(body).forEach((k) => { if (body[k] === '') delete body[k]; });
    try {
      const r = await api.create(kind, body);
      setOkMsg('Registro #' + r.id + ' guardado como borrador. Pase por la compuerta canónica para aprobarlo.');
      setForm((f) => Object.assign({}, f, { liters: '', amount_foreign: '', odometer_reading: '', station: '', notes: '', allocation_id: '' }));
      setFieldErrors({});
      app.notify('Movimiento registrado en borrador.');
    } catch (err) { applyApiError(err, setError, setFieldErrors); }
    finally { setBusy(false); }
  }

  if (!catalogs) return <Loading />;
  if (!app.session.empresa) return <AlertBox kind="warning" message="Debe seleccionar una empresa activa antes de registrar movimientos." />;

  const fields = [
    { name: 'vehicle_id', label: 'Vehículo', type: 'select', required: true, options: catalogs.vehicles.map((v) => ({ value: v.id, label: v.plate_number + (v.cost_center ? ' · ' + v.cost_center : '') })) },
    { name: 'driver_id', label: 'Conductor', type: 'select', required: true, options: catalogs.drivers.map((d) => ({ value: d.id, label: d.full_name })) },
    { name: 'card_id', label: 'Tarjeta', type: 'select', required: true, options: catalogs.cards.map((c) => ({ value: c.id, label: '••••' + c.card_last4 + (c.issuer ? ' · ' + c.issuer : '') + ' · ' + num(c.balance) + ' ' + c.currency_code })) },
    { name: 'liters', label: 'Litros', type: 'number', step: '0.01', required: true },
    { name: 'amount_foreign', label: 'Importe en divisa', type: 'number', step: '0.01', required: true },
    { name: 'currency_code', label: 'Moneda', type: 'select', required: true, options: (catalogs.currencies || []).map((c) => ({ value: c.code, label: c.code + ' · ' + c.name })) },
    { name: 'exchange_rate', label: 'Tasa de referencia (opcional)', type: 'number', step: '0.000001', hint: rate ? 'Vigente: ' + num(rate.rate, 6) + ' · ' + rate.source : 'Se tomará la tasa oficial vigente.' },
    { name: 'odometer_reading', label: 'Odómetro (opcional)', type: 'number', step: '0.01' },
  ];
  if (esConsumo) {
    fields.push({ name: 'station', label: 'Estación (opcional)' });
    fields.push({
      name: 'allocation_id', label: 'Asignación relacionada (opcional)', type: 'select',
      options: allocations.map((a) => ({
        value: a.id,
        label: '#' + a.id + ' · ' + a.plate_number + ' · ' + num(a.liters) + ' L · ' + fmtDate(a.allocated_at),
      })),
    });
  } else {
    fields.push({ name: 'notes', label: 'Notas (opcional)', type: 'textarea' });
  }

  return <>
    <PageHeader title={esConsumo ? 'Registrar repostaje' : 'Registrar asignación'}
      subtitle="La tasa se toma de currency_rates. El movimiento entra en borrador y requiere aprobación humana." />
    <form className="gaso-card p-3" onSubmit={submit}>
      <AlertBox message={error} kind="danger" />
      <AlertBox message={okMsg} kind="success" />
      <div className="row g-3">
        {fields.map((f) => <div className={f.type === 'textarea' ? 'col-12' : 'col-12 col-md-6'} key={f.name}>
          <Field field={f} value={form[f.name]} onChange={change} disabled={busy} error={fieldErrors[f.name]} />
        </div>)}
      </div>
      <FormButtons busy={busy} saveLabel="Registrar" onCancel={() => { setForm(Object.assign({}, form, { liters: '', amount_foreign: '', notes: '', station: '', exchange_rate:'', odometer_reading:'', allocation_id:'' })); setFieldErrors({}); setError(''); setOkMsg(''); }} />
    </form>
  </>;
}

function MovimientosView(props) {
  const app = props.app;
  const kind = props.kind;
  const esConsumo = kind === 'transactions';
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try { const r = await api.list(kind); setItems(r.items || []); }
    catch (e) { setError(msgError(e)); }
    finally { setLoading(false); }
  }, [kind]);

  useEffect(() => { load(); }, [load, props.refreshKey]);

  async function anular(row) {
    if (!window.confirm('¿Anular el registro #' + row.id + '? El histórico se conserva en la bitácora.')) return;
    try {
      await api.remove(kind, row.id, { csrf: app.session.csrf });
      app.notify('Registro anulado.');
      load();
    } catch (e) { setError(msgError(e)); }
  }

  const columnas = esConsumo ? [
    { name: 'transacted_at', label: 'Fecha', render: fmtDate },
    { name: 'plate_number', label: 'Vehículo' },
    { name: 'driver_name', label: 'Conductor' },
    { name: 'card_last4', label: 'Tarjeta', render: (v) => '••••' + (v || '') },
    { name: 'liters', label: 'Litros', render: (v) => num(v) },
    { name: 'amount_foreign', label: 'Importe divisa', render: (v, r) => num(v) + ' ' + (r.currency_code || '') },
    { name: 'amount_local', label: 'Importe CUP', render: (v) => money(v) },
    { name: 'station', label: 'Estación' },
    { name: 'data_origin', label: 'Origen', render: (v) => <Badge>{v}</Badge> },
  ] : [
    { name: 'allocated_at', label: 'Fecha', render: fmtDate },
    { name: 'plate_number', label: 'Vehículo' },
    { name: 'driver_name', label: 'Conductor' },
    { name: 'card_last4', label: 'Tarjeta', render: (v) => '••••' + (v || '') },
    { name: 'liters', label: 'Litros', render: (v) => num(v) },
    { name: 'amount_foreign', label: 'Divisa', render: (v, r) => num(v) + ' ' + (r.currency_code || '') },
    { name: 'amount_local', label: 'CUP', render: (v) => money(v) },
  ];

  return <>
    <PageHeader title={esConsumo ? 'Consumos / repostajes' : 'Asignaciones'}
      subtitle="Borrados lógicos: el histórico se conserva para auditoría."
      actions={<>
        <button className="btn btn-outline-secondary btn-sm" onClick={load}>Actualizar</button>
        <button className="btn btn-accent btn-sm" onClick={() => app.go(esConsumo ? 'consumos-nuevo' : 'asignaciones-nuevo')}>+ Nuevo</button>
      </>} />
    <AlertBox message={error} kind="danger" />
    {loading ? <Loading /> : <div className="gaso-card p-3"><DataTable columns={columnas} rows={items}
      emptyText="No hay movimientos registrados."
      actions={app.can('operator') ? (row) => <button className="btn btn-sm btn-outline-danger" onClick={() => anular(row)}>Anular</button> : null}
    /></div>}
  </>;
}

/* ---------------------------- canónica -------------------------------- */

function CanonicalView(props) {
  const app = props.app;
  const [data, setData] = useState({ items: [], pendientes: 0 });
  const [refs, setRefs] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try { setData(await api.list('canonical')); }
    catch (e) { setError(msgError(e)); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load, props.refreshKey]);

  async function change(id, estado) {
    const referencia = String(refs[id] || '').trim();
    if (referencia.length < 4) {
      setError('Escriba una referencia escrita (acta, ticket o correo) de al menos 4 caracteres.');
      return;
    }
    setError(''); setBusyId(id);
    try {
      if (estado === 'aprobado') await api.approve(id, referencia, app.session.csrf);
      else await api.reject(id, referencia, app.session.csrf);
      app.notify('Movimiento ' + estado + '.');
      await load();
    } catch (e) { setError(msgError(e)); }
    finally { setBusyId(null); }
  }

  const columns = [
    { name: 'fecha', label: 'Fecha', render: fmtDate },
    { name: 'tipo', label: 'Tipo' },
    { name: 'placa', label: 'Vehículo' },
    { name: 'centro_costo', label: 'Centro de costo' },
    { name: 'litros', label: 'Litros', render: (v) => num(v) },
    { name: 'importe_cup', label: 'Importe', render: (v) => money(v) },
    { name: 'estado', label: 'Estado', render: (v) => <Badge>{v}</Badge> },
    { name: 'aprobado_ref', label: 'Referencia' },
  ];

  return <>
    <PageHeader title="Contrato canónico" subtitle={'Compuerta humana · ' + app.session.contrato}
      actions={<button className="btn btn-outline-secondary btn-sm" onClick={load}>Actualizar</button>} />
    <AlertBox message={error} kind="danger" />
    <AlertBox kind={data.pendientes > 0 ? 'warning' : 'success'}
      message={data.pendientes + ' movimiento(s) pendientes de aprobación. Los borradores nunca alimentan el tablero ISDE.'} />
    {loading ? <Loading /> : <div className="gaso-card p-3"><DataTable columns={columns} rows={data.items} emptyText="La cola está vacía."
      actions={(row) => {
        if (row.estado !== 'borrador' || !app.can('admin')) return null;
        return <div className="d-flex justify-content-end align-items-center gap-2 no-print">
          <input className="form-control form-control-sm" style={{ width: '9rem' }} placeholder="ACTA-123" value={refs[row.id] || ''} onChange={(e) => setRefs(Object.assign({}, refs, { [row.id]: e.target.value }))} />
          <button className="btn btn-sm btn-accent" disabled={busyId === row.id} onClick={() => change(row.id, 'aprobado')}>Aprobar</button>
          <button className="btn btn-sm btn-outline-danger" disabled={busyId === row.id} onClick={() => change(row.id, 'rechazado')}>Rechazar</button>
        </div>;
      }}
    /></div>}
  </>;
}

/* ----------------------------- CRUD genérico --------------------------- */

const CRUD = {
  vehicles: {
    title: 'Vehículos', subtitle: 'Centro de costo del contrato canónico P2.',
    fields: [
      { name: 'plate_number', label: 'Matrícula', required: true },
      { name: 'model', label: 'Modelo' },
      { name: 'tank_capacity', label: 'Capacidad del tanque (L)', type: 'number', step: '0.01', def: '0' },
      { name: 'cost_center', label: 'Centro de costo' },
      { name: 'is_active', label: 'Activo', type: 'checkbox', def: true },
    ],
    columns: [
      { name: 'plate_number', label: 'Matrícula' }, { name: 'model', label: 'Modelo' },
      { name: 'tank_capacity', label: 'Capacidad', render: (v) => num(v) },
      { name: 'cost_center', label: 'Centro de costo' },
      { name: 'is_active', label: 'Estado', render: (v) => v ? 'Activo' : 'Inactivo' },
    ],
  },
  drivers: {
    title: 'Conductores', subtitle: 'Datos de identificación del personal autorizado.',
    fields: [
      { name: 'full_name', label: 'Nombre completo', required: true },
      { name: 'id_number', label: 'Documento / carné', required: true },
      { name: 'license_no', label: 'Licencia' },
      { name: 'phone', label: 'Teléfono' },
      { name: 'is_active', label: 'Activo', type: 'checkbox', def: true },
    ],
    columns: [
      { name: 'full_name', label: 'Nombre' }, { name: 'id_number', label: 'Documento' },
      { name: 'license_no', label: 'Licencia' }, { name: 'phone', label: 'Teléfono' },
      { name: 'is_active', label: 'Estado', render: (v) => v ? 'Activo' : 'Inactivo' },
    ],
  },
  cards: {
    title: 'Tarjetas', subtitle: 'Nunca se guarda el PAN: solo hash con pepper y últimos 4 dígitos. Soporta CUP, USD y MLC.',
    fields: [
      { name: 'card_number', label: 'Número de tarjeta', required: true, hint: 'En edición, dejar vacío conserva el token actual. Nunca se muestra ni se guarda el PAN completo.', autoComplete:'off' },
      { name: 'issuer', label: 'Emisor' },
      { name: 'card_type_id', label: 'Tipo de tarjeta', type: 'select', hint:'Prepago, crédito, propia, terceros, etc.' },
      { name: 'currency_code', label: 'Moneda', type: 'select', required: true, def: 'CUP' },
      { name: 'notes', label: 'Notas', type: 'textarea' },
      { name: 'is_active', label: 'Activa', type: 'checkbox', def: true },
    ],
    columns: [
      { name: 'card_last4', label: 'Tarjeta', render: (v) => '••••' + (v || '') },
      { name: 'card_type_name', label: 'Tipo', render: (v) => v || '—' },
      { name: 'issuer', label: 'Emisor' },
      { name: 'balance', label: 'Saldo', render: (v, row) => num(v) + ' ' + (row.currency_code || '') },
      { name: 'balance_origin', label: 'Origen', render: (v) => <Badge>{v}</Badge> },
      { name: 'is_active', label: 'Estado', render: (v) => v ? 'Activa' : 'Inactiva' },
    ],
  },
  rates: {
    title: 'Tipos de cambio', subtitle: 'Tasa por 1 unidad de moneda en CUP. CUP=1. Usada por consumos, asignaciones y recargas.',
    noEdit: true, adminOnly: true,
    fields: [
      { name: 'currency_code', label: 'Moneda', type: 'select', required: true, def: 'USD' },
      { name: 'rate', label: 'Tasa (CUP por 1 unidad)', type: 'number', step: '0.000001', min:'0.000001', required: true, hint:'Ej: USD 400, MLC 200, CUP 1' },
    ],
    columns: [
      { name: 'currency_code', label: 'Moneda' },
      { name: 'rate', label: 'Tasa en CUP', render: (v) => num(v, 6) },
      { name: 'source', label: 'Fuente' },
      { name: 'effective_at', label: 'Vigente desde', render: fmtDate },
    ],
  },
  'card-types': {
    title: 'Tipos de tarjeta', subtitle: 'Clasificación operativa: propia, terceros, prepago, crédito, virtual, etc.',
    adminOnly: true,
    fields: [
      { name: 'name', label: 'Nombre', required: true },
      { name: 'is_active', label: 'Activo', type: 'checkbox', def: true },
    ],
    columns: [
      { name: 'name', label: 'Tipo' },
      { name: 'cards_count', label: 'Tarjetas', render: (v) => String(v || 0) },
      { name: 'is_active', label: 'Estado', render: (v) => v ? 'Activo' : 'Inactivo' },
    ],
  },
  currencies: {
    title: 'Monedas', subtitle: 'Catálogo de monedas soportadas. CUP, USD y MLC son base y no se eliminan.',
    adminOnly: true,
    fields: [
      { name: 'code', label: 'Código (3 letras)', required: true, maxLength: 3, hint:'Ej. USD, MLC, EUR' },
      { name: 'name', label: 'Nombre', required: true },
      { name: 'symbol', label: 'Símbolo' },
      { name: 'decimals', label: 'Decimales', type: 'number', min:'0', max:'4', def: '2' },
      { name: 'is_active', label: 'Activa', type: 'checkbox', def: true },
    ],
    columns: [
      { name: 'code', label: 'Código' },
      { name: 'name', label: 'Nombre' },
      { name: 'symbol', label: 'Símbolo' },
      { name: 'rates_count', label: 'Tasas', render: (v) => String(v || 0) },
      { name: 'is_active', label: 'Estado', render: (v) => v ? 'Activa' : 'Inactiva' },
    ],
  },
  users: {
    title: 'Usuarios', subtitle: 'Roles: superadmin · admin · operator · auditor.',
    adminOnly: true,
    fields: [
      { name: 'username', label: 'Usuario', required: true, autoComplete:'off' },
      { name: 'password', label: 'Contraseña', type: 'password', hint: 'Mínimo 6 caracteres. Vacío conserva la actual.' },
      { name: 'full_name', label: 'Nombre completo' },
      { name: 'role', label: 'Rol', type: 'select', options: [{ value: 'operator', label: 'operator' }, { value: 'admin', label: 'admin' }, { value: 'auditor', label: 'auditor' }, { value: 'superadmin', label: 'superadmin' }] },
      { name: 'tenant_id', label: 'Empresa', type: 'select' },
      { name: 'is_active', label: 'Activo', type: 'checkbox', def: true },
    ],
    columns: [
      { name: 'username', label: 'Usuario' }, { name: 'full_name', label: 'Nombre' },
      { name: 'role', label: 'Rol' }, { name: 'tenant_name', label: 'Empresa' },
      { name: 'is_active', label: 'Estado', render: (v) => v ? 'Activo' : 'Inactivo' },
    ],
  },
  tenants: {
    title: 'Empresas', subtitle: 'Estructura por empresa y subsidiarias (solo superadmin).',
    superOnly: true,
    fields: [
      { name: 'name', label: 'Nombre', required: true },
      { name: 'code', label: 'Código', required: true },
      { name: 'parent_id', label: 'Empresa padre', type: 'select' },
      { name: 'tax_id', label: 'Identificador fiscal' },
      { name: 'is_active', label: 'Activa', type: 'checkbox', def: true },
    ],
    columns: [
      { name: 'name', label: 'Empresa' }, { name: 'code', label: 'Código' },
      { name: 'parent_name', label: 'Padre' }, { name: 'tax_id', label: 'ID fiscal' },
      { name: 'is_active', label: 'Estado', render: (v) => v ? 'Activa' : 'Inactiva' },
    ],
  },
};

function CrudView(props) {
  const app = props.app;
  const key = props.resource;
  const cfg = CRUD[key];
  const [items, setItems] = useState([]);
  const [tenants, setTenants] = useState([]);
  const [roles, setRoles] = useState([]);
  const [catalogs, setCatalogs] = useState({ currencies: [], card_types: [] });
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({});
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const [r, c] = await Promise.all([
        api.list(key),
        api.catalogs().catch(() => ({ currencies: [], card_types: [] })),
      ]);
      setItems(r.items || []);
      setCatalogs(c);
      if (r.tenants) setTenants(r.tenants);
      if (r.roles) setRoles(r.roles);
    } catch (e) { setError(msgError(e)); }
    finally { setLoading(false); }
  }, [key]);

  useEffect(() => { load(); }, [load, props.refreshKey]);

  const fields = useMemo(() => cfg.fields.map((f) => {
    if (f.name === 'tenant_id' || f.name === 'parent_id') {
      const opciones = key === 'tenants' ? items : tenants;
      const idActual = editing && editing !== 'new' ? editing.id : null;
      return Object.assign({}, f, { options: opciones.filter((t) => t.id !== idActual).map((t) => ({ value: t.id, label: t.name })) });
    }
    if (f.name === 'role' && roles.length) {
      return Object.assign({}, f, { options: roles.map((r) => ({ value: r, label: r })) });
    }
    if (f.name === 'card_type_id') {
      return Object.assign({}, f, { options: (catalogs.card_types || []).map((t) => ({ value: t.id, label: t.name })) });
    }
    if (f.name === 'currency_code') {
      return Object.assign({}, f, { options: (catalogs.currencies || []).map((c) => ({ value: c.code, label: c.code + ' · ' + c.name })) });
    }
    return f;
  }), [cfg, tenants, roles, items, editing, key, catalogs]);

  function defaults() {
    const out = {};
    fields.forEach((f) => { out[f.name] = f.def !== undefined ? f.def : (f.type === 'checkbox' ? false : ''); });
    return out;
  }
  function openNew() {
    setError(''); setFieldErrors({});
    setForm(defaults());
    setEditing('new');
  }
  function openEdit(item) {
    setError(''); setFieldErrors({});
    const f = defaults();
    Object.keys(f).forEach((k) => { f[k] = item[k] === null || item[k] === undefined ? f[k] : item[k]; });
    if (key === 'cards') f.card_number = '';
    if (key === 'users') f.password = '';
    setForm(f);
    setEditing(item);
  }
  function change(e) {
    const name = e.target.name;
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((f) => Object.assign({}, f, { [name]: value }));
    if (fieldErrors[name]) setFieldErrors((fe) => { const n = Object.assign({}, fe); delete n[name]; return n; });
  }
  function validateCrud() {
    const errs = {};
    fields.forEach((f) => {
      const v = form[f.name];
      const empty = v === '' || v === null || v === undefined;
      if (f.required && empty) errs[f.name] = 'Campo obligatorio.';
      if (!empty && f.type === 'number' && !isFinite(Number(v))) errs[f.name] = 'Número inválido.';
      if (!empty && f.min !== undefined && Number(v) < Number(f.min)) errs[f.name] = 'Debe ser >= ' + f.min + '.';
    });
    if (key === 'users' && editing === 'new' && String(form.password || '').length < 6) errs.password = 'Mínimo 6 caracteres.';
    if (key === 'users' && editing !== 'new' && form.password && String(form.password).length < 6) errs.password = 'Mínimo 6 caracteres.';
    if (key === 'cards' && editing === 'new' && !String(form.card_number || '').trim()) errs.card_number = 'Número de tarjeta obligatorio.';
    if ((key === 'rates' || key === 'currencies') && form.currency_code && !/^[A-Z]{3}$/.test(String(form.currency_code).toUpperCase())) errs.currency_code = 'Use 3 letras (ej. USD).';
    if (key === 'currencies' && form.code && !/^[A-Z]{3}$/.test(String(form.code).toUpperCase())) errs.code = 'Use 3 letras (ej. MLC).';
    return errs;
  }
  async function save(e) {
    e.preventDefault();
    setError('');
    const errs = validateCrud();
    setFieldErrors(errs);
    if (Object.keys(errs).length) { setError('Revise los campos marcados.'); return; }
    setBusy(true);
    const body = Object.assign({}, form, { csrf: app.session.csrf });
    if (body.card_number === '' && key === 'cards') delete body.card_number;
    if (body.password === '' && key === 'users' && editing !== 'new') delete body.password;
    if (body.currency_code) body.currency_code = String(body.currency_code).toUpperCase();
    if (key === 'currencies' && body.code) body.code = String(body.code).toUpperCase();
    try {
      if (editing === 'new') await api.create(key, body);
      else await api.update(key, editing.id, body);
      app.notify(editing === 'new' ? 'Registro creado.' : 'Registro actualizado.');
      setEditing(null);
      await load();
    } catch (err) { applyApiError(err, setError, setFieldErrors); }
    finally { setBusy(false); }
  }
  async function remove(item) {
    if (!window.confirm('¿Eliminar "' + (item.name || item.plate_number || item.full_name || item.username || item.currency_code || ('#' + item.id)) + '"?')) return;
    setError('');
    try {
      await api.remove(key, item.id, { csrf: app.session.csrf });
      app.notify('Registro eliminado.');
      await load();
    } catch (err) { setError(msgError(err)); }
  }

  if (cfg.superOnly && !app.can('superadmin')) return <AlertBox kind="warning" message="Esta sección requiere rol superadmin." />;
  if (cfg.adminOnly && !app.can('admin')) return <AlertBox kind="warning" message="Esta sección requiere rol admin o superior." />;

  return <>
    <PageHeader title={cfg.title} subtitle={cfg.subtitle}
      actions={<>
        <button className="btn btn-outline-secondary btn-sm" onClick={load}>Actualizar</button>
        <button className="btn btn-accent btn-sm" onClick={openNew}>+ Nuevo</button>
      </>} />
    <AlertBox message={error} kind="danger" />
    {editing && <form className="gaso-card p-3 mb-3" onSubmit={save}>
      <h2 className="gaso-section-title mb-3">{editing === 'new' ? 'Nuevo registro' : 'Editar registro #' + editing.id}</h2>
      <div className="row g-3">
        {fields.map((f) => <div className={f.type === 'textarea' ? 'col-12' : 'col-12 col-md-6'} key={f.name}><Field field={f} value={form[f.name]} onChange={change} disabled={busy} error={fieldErrors[f.name]} /></div>)}
      </div>
      <FormButtons busy={busy} onCancel={() => { setEditing(null); setFieldErrors({}); }} />
    </form>}
    {loading ? <Loading /> : <div className="gaso-card p-3"><DataTable columns={cfg.columns} rows={items}
      emptyText={'No hay registros en ' + cfg.title.toLowerCase() + '.'}
      actions={(row) => <div className="d-flex gap-2 justify-content-end no-print">
        {!cfg.noEdit && <button className="btn btn-sm btn-outline-secondary" onClick={() => openEdit(row)}>Editar</button>}
        <button className="btn btn-sm btn-outline-danger" onClick={() => remove(row)}>Eliminar</button>
      </div>}
    /></div>}
  </>;
}

/* ------------------------------- informes ------------------------------ */

const REPORTES = [
  { key: 'balances', label: 'Saldos por vehículo' },
  { key: 'by-vehicle', label: 'Consumo por vehículo' },
  { key: 'by-driver', label: 'Consumo por conductor' },
  { key: 'by-tenant', label: 'Consumo por empresa' },
  { key: 'by-currency', label: 'Asignaciones por moneda' },
  { key: 'by-card-type', label: 'Tarjetas por tipo/moneda' },
  { key: 'recharges', label: 'Recargas por período/tarjeta' },
  { key: 'recharge-batches', label: 'Lotes importación recargas' },
  { key: 'audit', label: 'Auditoría', adminOnly: true },
];

function ReportsView(props) {
  const app = props.app;
  const [tipo, setTipo] = useState('balances');
  const [rows, setRows] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [filtros, setFiltros] = useState({ from: '', to: '', card_id: '' });

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const qs = (tipo === 'recharges' || tipo === 'recharge-batches')
        ? ('?from=' + encodeURIComponent(filtros.from || '') + '&to=' + encodeURIComponent(filtros.to || '') + (tipo === 'recharges' && filtros.card_id ? ('&card_id=' + encodeURIComponent(filtros.card_id)) : ''))
        : '';
      const r = await api.report(tipo, qs); setRows(r.items || []);
    }
    catch (e) { setError(msgError(e)); setRows([]); }
    finally { setLoading(false); }
  }, [tipo, filtros]);

  useEffect(() => { load(); }, [load]);

  const hidden = ['password_hash','card_token','row_hash','file_sha256','summary_json'];
  const columns = rows.length ? Object.keys(rows[0]).filter((k) => hidden.indexOf(k) < 0 && !/^card_number$/i.test(k)).map((k) => ({
    name: k,
    label: k.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
    render: (v) => {
      if (v === null || v === undefined || v === '') return '—';
      if (typeof v === 'number') return /id$|count$|rows$|ok_rows$|error_rows$|total_rows/i.test(k) ? String(v) : num(v);
      if (typeof v === 'object') return JSON.stringify(v);
      if (/status|estado|origin|origen/.test(k)) return <Badge>{String(v)}</Badge>;
      if (/at$|date|fecha/.test(k) && String(v).includes('-')) return fmtDate(v);
      return String(v);
    },
  })) : [];
  const totals = useMemo(() => {
    if (!rows.length) return null;
    const sum = (keys) => keys.reduce((acc,k)=> acc + rows.reduce((n,r)=> n + (Number(r[k])||0), 0), 0);
    if (tipo === 'balances') return [{label:'Vehículos',value:String(rows.length)},{label:'Litros asignados',value:num(sum(['allocated_liters','litros_asignados']))},{label:'Litros consumidos',value:num(sum(['consumed_liters','litros_consumidos']))}];
    if (tipo === 'by-currency') return [{label:'Monedas',value:String(rows.length)},{label:'Movimientos',value:String(sum(['movimientos']))},{label:'Total divisa',value:num(sum(['total_foreign']))},{label:'Total CUP',value:money(sum(['total_cup']))}];
    if (tipo === 'by-card-type') return [{label:'Tipos',value:String(rows.length)},{label:'Tarjetas',value:String(sum(['tarjetas']))},{label:'Activas',value:String(sum(['activas']))},{label:'Saldo',value:num(sum(['saldo_total']))}];
    if (tipo === 'recharges') return [{label:'Recargas',value:String(rows.length)},{label:'Monto total',value:num(sum(['amount']))},{label:'Equivalente CUP',value:money(sum(['amount_local']))}];
    if (tipo === 'audit') return [{label:'Eventos',value:String(rows.length)}];
    return [{label:'Filas',value:String(rows.length)}];
  }, [rows, tipo]);

  function exportar() {
    downloadCSV('gaso_' + tipo + '_' + new Date().toISOString().slice(0, 10) + '.csv', toCSV(rows, columns));
    app.notify('CSV generado en el navegador.');
  }

  return <>
    <PageHeader title="Informes" subtitle="CSV generado localmente, sin PAN ni fórmulas activas."
      actions={<button className="btn btn-outline-secondary btn-sm" onClick={exportar} disabled={!rows.length}>Exportar CSV</button>} />
    <ul className="nav nav-pills gaso-nav mb-3">
      {REPORTES.filter((r) => !r.adminOnly || app.can('admin')).map((r) => <li className="nav-item" key={r.key}>
        <button className={'nav-link btn btn-link ' + (tipo === r.key ? 'active' : '')} onClick={() => setTipo(r.key)}>{r.label}</button>
      </li>)}
    </ul>
    {(tipo === 'recharges' || tipo === 'recharge-batches') && <div className="gaso-card p-3 mb-3"><div className="row g-2 align-items-end">
      <div className="col-md-3"><label className="form-label small">Desde</label><input className="form-control form-control-sm" type="date" value={filtros.from} onChange={(e)=>setFiltros({...filtros,from:e.target.value})} /></div>
      <div className="col-md-3"><label className="form-label small">Hasta</label><input className="form-control form-control-sm" type="date" value={filtros.to} onChange={(e)=>setFiltros({...filtros,to:e.target.value})} /></div>
      {tipo === 'recharges' && <div className="col-md-3"><label className="form-label small">Card ID</label><input className="form-control form-control-sm" value={filtros.card_id} onChange={(e)=>setFiltros({...filtros,card_id:e.target.value})} placeholder="opcional" /></div>}
      <div className="col-md-3 d-flex gap-2"><button className="btn btn-sm btn-accent" onClick={load}>Aplicar</button><button className="btn btn-sm btn-outline-secondary" onClick={()=>setFiltros({from:'',to:'',card_id:''})}>Limpiar</button></div>
    </div></div>}
    {totals && <div className="gaso-stat-strip mb-3">{totals.map((t)=><div className="gaso-stat" key={t.label}><div className="k">{t.label}</div><div className="v">{t.value}</div></div>)}</div>}
    <AlertBox message={error} kind="danger" />
    {loading ? <Loading /> : <div className="gaso-card p-3"><DataTable columns={columns} rows={rows} emptyText="No hay datos para este informe." /></div>}
  </>;
}

/* ------------------------- consola de control (web) --------------------- */

const CONTROL_TABS = [
  { key: 'resumen', label: 'Resumen' },
  { key: 'bitacora', label: 'Bitácora' },
  { key: 'usuarios', label: 'Usuarios' },
  { key: 'visual', label: 'Visual' },
  { key: 'seguridad', label: 'Seguridad' },
  { key: 'cambios', label: 'Cambios del proyecto' },
  { key: 'plan', label: 'Plan de mejoras' },
  { key: 'fichas', label: 'Ficha de costo' },
  { key: 'db', label: 'Vistas BD' },
];

const VISUAL_FIELDS = [
  { clave: 'tema_accent', label: 'Color de acento', type: 'color' },
  { clave: 'tablas_compactas', label: 'Tablas compactas', type: 'checkbox' },
  { clave: 'mostrar_pie', label: 'Mostrar firma en el pie', type: 'checkbox' },
];
const SECURITY_FIELDS = [
  { clave: 'max_intentos_login', label: 'Intentos fallos permitidos', type: 'number' },
  { clave: 'ventana_bloqueo_minutos', label: 'Ventana de bloqueo (min)', type: 'number' },
  { clave: 'session_minutos', label: 'Inactividad máxima (min)', type: 'number' },
  { clave: 'referencia_min', label: 'Mínimo de referencia (4-10)', type: 'number' },
  { clave: 'mostrar_ip_bitacora', label: 'Mostrar IP en bitácora', type: 'checkbox' },
];

function jsonCorto(valor) {
  if (valor === null || valor === undefined || valor === '') return '—';
  if (typeof valor !== 'object') return String(valor);
  const texto = JSON.stringify(valor);
  return texto.length > 90 ? texto.slice(0, 87) + '…' : texto;
}

function ControlView(props) {
  const app = props.app;
  const [tab, setTab] = useState('resumen');
  const [overview, setOverview] = useState(null);
  const [audit, setAudit] = useState([]);
  const [logs, setLogs] = useState([]);
  const [mostrarIp, setMostrarIp] = useState(true);
  const [settings, setSettings] = useState({});
  const [changelog, setChangelog] = useState([]);
  const [plan, setPlan] = useState([]);
  const [planesResumen, setPlanesResumen] = useState({});
  const [aprobados, setAprobados] = useState([]);
  const [sheets, setSheets] = useState([]);
  const [printSheet, setPrintSheet] = useState(null);
  const [dbViews, setDbViews] = useState({ available: true, items: [] });
  const [error, setError] = useState('');
  const [okMsg, setOkMsg] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [cambioForm, setCambioForm] = useState({ version: '2026.11.25', tipo: 'mejora', titulo: '', detalle: '', autor: '' });
  const [planForm, setPlanForm] = useState({ demo_target: 'DEMO-2', titulo: '', detalle: '', orden: 0, estado: 'pendiente' });
  const [sheetForm, setSheetForm] = useState({
    titulo: '', fecha: new Date().toISOString().slice(0, 10), centro_costo: '', placa: '',
    litros: '', precio_cup_litro: '', gastos_pct: '0', margen_pct: '0', notas: '',
  });

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const [o, a, l, s, c, p, f, can, db] = await Promise.all([
        api.control(), api.controlAudit(), api.controlLoginAttempts(),
        api.controlSettings(), api.controlChangelog(), api.controlPlan(),
        api.costSheets(), api.list('canonical'), api.controlDbViews().catch((e) => ({ available:false, error:msgError(e), items:[] })),
      ]);
      setOverview(o);
      setAudit(a.items || []);
      setMostrarIp(a.mostrar_ip !== false);
      setLogs(l.items || []);
      const mapa = {};
      (s.items || []).forEach((x) => { mapa[x.clave] = x.valor; });
      setSettings(mapa);
      setChangelog(c.items || []);
      setPlan(p.items || []);
      setPlanesResumen(p.resumen || {});
      setSheets(f.items || []);
      setAprobados((can.items || []).filter((x) => x.estado === 'aprobado' || x.estado === 'exportado'));
      setDbViews(db || { available:true, items:[] });
    } catch (e) { setError(msgError(e)); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  function avisar(mensaje) {
    setOkMsg(mensaje);
    app.notify(mensaje);
  }

  function settingValue(clave) {
    const v = settings[clave];
    return v === undefined || v === null ? '' : v;
  }
  function changeSetting(clave, valor) {
    setSettings((s) => Object.assign({}, s, { [clave]: valor }));
  }
  async function guardarSettings(fields) {
    setBusy(true); setError(''); setOkMsg('');
    const bloque = {};
    fields.forEach((f) => { bloque[f.clave] = settingValue(f.clave); });
    try {
      await api.saveSettings(bloque, app.session.csrf);
      avisar('Ajustes guardados. Recarga la página para aplicar los cambios visuales.');
      await load();
    } catch (e) { setError(msgError(e)); }
    finally { setBusy(false); }
  }

  function renderSetting(f) {
    const v = settingValue(f.clave);
    if (f.type === 'checkbox') {
      return <input type="checkbox" className="form-check-input" id={'set_' + f.clave}
        checked={v === '1' || v === true} onChange={(e) => changeSetting(f.clave, e.target.checked ? '1' : '0')} />;
    }
    if (f.type === 'color') {
      return <input type="color" className="form-control form-control-sm" id={'set_' + f.clave}
        value={/^#[0-9a-fA-F]{6}$/.test(String(v)) ? v : '#0f766e'}
        onChange={(e) => changeSetting(f.clave, e.target.value)} />;
    }
    return <input type="number" className="form-control form-control-sm" id={'set_' + f.clave}
      value={v} onChange={(e) => changeSetting(f.clave, e.target.value)} />;
  }

  async function guardarCambio(e) {
    e.preventDefault();
    setBusy(true); setError('');
    try {
      await api.addChangelog(cambioForm, app.session.csrf);
      setCambioForm(Object.assign({}, cambioForm, { titulo: '', detalle: '' }));
      avisar('Cambio añadido a la bitácora del proyecto.');
      await load();
    } catch (err) { setError(msgError(err)); }
    finally { setBusy(false); }
  }

  async function guardarPlan(e) {
    e.preventDefault();
    setBusy(true); setError('');
    try {
      await api.addPlan(planForm, app.session.csrf);
      setPlanForm(Object.assign({}, planForm, { titulo: '', detalle: '' }));
      avisar('Mejora añadida al plan.');
      await load();
    } catch (err) { setError(msgError(err)); }
    finally { setBusy(false); }
  }

  async function cambiarEstadoPlan(row, estado) {
    try {
      await api.updatePlan(row.id, { estado: estado }, app.session.csrf);
      avisar('Estado actualizado a ' + estado + '.');
      await load();
    } catch (e) { setError(msgError(e)); }
  }

  function usarAprobado(id) {
    const fila = aprobados.find((x) => String(x.id) === String(id));
    if (!fila) return;
    const litros = Number(fila.litros || 0);
    const importe = Number(fila.importe_cup || 0);
    setSheetForm((f) => Object.assign({}, f, {
      placa: fila.placa || '', centro_costo: fila.centro_costo || '',
      litros: litros ? String(litros) : '',
      precio_cup_litro: litros ? String(Number((importe / litros).toFixed(4))) : '',
      titulo: f.titulo || ('Ficha ' + (fila.placa || '') + ' · ' + fila.fecha.slice(0, 10)),
    }));
  }

  const calc = useMemo(() => {
    const litros = Number(sheetForm.litros || 0);
    const precio = Number(sheetForm.precio_cup_litro || 0);
    const g = Number(sheetForm.gastos_pct || 0);
    const m = Number(sheetForm.margen_pct || 0);
    const combustible = litros * precio;
    const gastos = combustible * g / 100;
    const subtotal = combustible + gastos;
    const margen = subtotal * m / 100;
    return {
      combustible: combustible, gastos: gastos, subtotal: subtotal,
      margen: margen, total: subtotal + margen,
      costo_litro: litros > 0 ? (subtotal + margen) / litros : 0,
    };
  }, [sheetForm.litros, sheetForm.precio_cup_litro, sheetForm.gastos_pct, sheetForm.margen_pct]);

  async function guardarFicha(e) {
    e.preventDefault();
    setBusy(true); setError('');
    try {
      await api.saveCostSheet(sheetForm, app.session.csrf);
      avisar('Ficha de costo guardada por ' + money(calc.total) + '.');
      await load();
    } catch (err) { setError(msgError(err)); }
    finally { setBusy(false); }
  }

  async function borrarFicha(row) {
    if (!window.confirm('¿Eliminar la ficha "' + row.titulo + '"?')) return;
    try {
      await api.deleteCostSheet(row.id, app.session.csrf);
      avisar('Ficha eliminada.');
      if (printSheet && printSheet.id === row.id) setPrintSheet(null);
      await load();
    } catch (e) { setError(msgError(e)); }
  }

  async function generarVistasDb() {
    setBusy(true); setError('');
    try {
      const r = await api.generateDbViews(app.session.csrf);
      setDbViews(r);
      avisar('Vistas rápidas creadas/actualizadas.');
    } catch (e) { setError(msgError(e)); }
    finally { setBusy(false); }
  }

  function imprimirFicha(row) {
    setPrintSheet(row);
    document.body.classList.add('gaso-print-mode');
    const terminar = () => {
      document.body.classList.remove('gaso-print-mode');
      window.removeEventListener('afterprint', terminar);
      setPrintSheet(null);
    };
    window.addEventListener('afterprint', terminar);
    setTimeout(() => window.print(), 120);
    // Firefox/headless sometimes omite afterprint: limpieza de seguridad.
    setTimeout(terminar, 8000);
  }

  if (!CFG.CONTROL_WEB_ONLY) {
    return <AlertBox kind="warning" message="La consola de control no está disponible en este cliente." />;
  }
  if (loading) return <Loading text="Cargando consola de control…" />;

  const st = overview && overview.stats ? overview.stats : {};
  const kpis = [
    { label: 'Usuarios', valor: st.usuarios }, { label: 'Empresas', valor: st.empresas },
    { label: 'Movimientos aprobados', valor: st.aprobados }, { label: 'Pendientes', valor: st.pendientes },
    { label: 'Entradas de bitácora', valor: st.auditorias }, { label: 'Fichas de costo', valor: st.fichas },
  ];

  return <>
    <PageHeader title="Consola de control" subtitle={'Solo superadmin · cliente web · versión ' + (overview && overview.version ? overview.version : '—')} />
    <AlertBox message={error} kind="danger" />
    <AlertBox message={okMsg} kind="success" />
    <ul className="nav nav-pills gaso-nav mb-3">
      {CONTROL_TABS.map((t) => <li className="nav-item" key={t.key}>
        <button className={'nav-link btn btn-sm ' + (tab === t.key ? 'btn-accent active' : 'btn-outline-secondary')}
          onClick={() => { setTab(t.key); setError(''); setOkMsg(''); }}>{t.label}</button>
      </li>)}
    </ul>

    {tab === 'resumen' && <>
      <div className="row g-3">
        {kpis.map((k) => <div className="col-6 col-md-4 col-xl-2" key={k.label}>
          <div className="gaso-card gaso-kpi p-3"><div className="label">{k.label}</div><div className="value">{k.valor}</div></div>
        </div>)}
      </div>
      <div className="gaso-card p-3 mt-3">
        <h2 className="gaso-section-title mb-2">Roles activos</h2>
        <div className="d-flex flex-wrap gap-2">
          {(overview && overview.roles ? overview.roles : []).map((r) => <Badge key={r.role}>{r.role} · {r.n}</Badge>)}
        </div>
        <p className="gaso-muted small mt-3 mb-0">
          Esta consola queda fuera de la APK: el cliente Android usa <code>CLIENT='apk'</code> y
          <code> CONTROL_WEB_ONLY=false</code>. El backend rechaza estas rutas si no recibe
          <code> X-GASO-CLIENT: web</code>.
        </p>
      </div>
    </>}

    {tab === 'bitacora' && <>
      <PageHeader title="Bitácora de usuarios" subtitle="Acciones registradas por el backend (últimas 300)." />
      <div className="gaso-card p-3"><DataTable
        columns={[
          { name: 'created_at', label: 'Fecha', render: fmtDate },
          { name: 'username', label: 'Usuario' },
          { name: 'action', label: 'Acción' },
          { name: 'entity', label: 'Entidad' },
          { name: 'entity_id', label: 'ID' },
          { name: 'old_values', label: 'Antes', render: jsonCorto },
          { name: 'new_values', label: 'Después', render: jsonCorto },
        ].concat(mostrarIp ? [{ name: 'ip_address', label: 'IP' }] : [])}
        rows={audit} emptyText="Sin entradas en la bitácora." /></div>
      <PageHeader title="Intentos de acceso" subtitle="Últimos 150 intentos; sirve para ajustar la seguridad." />
      <div className="gaso-card p-3"><DataTable
        columns={[
          { name: 'attempted_at', label: 'Fecha', render: fmtDate },
          { name: 'username', label: 'Usuario' },
          { name: 'ip_address', label: 'IP' },
          { name: 'success', label: 'Resultado', render: (v) => v ? 'Correcto' : 'Fallido' },
        ]} rows={logs} emptyText="Sin intentos registrados." /></div>
    </>}

    {tab === 'usuarios' && <>
      <AlertBox kind="info" message="Aquí se gestionan usuarios, roles y empresas. Los cambios quedan en la bitácora." />
      <CrudView app={app} resource="users" refreshKey={props.refreshKey} />
    </>}

    {tab === 'visual' && <>
      <PageHeader title="Configuración visual" subtitle="Afecta al cliente web tras recargar la página." />
      <form className="gaso-card p-3" onSubmit={(e) => { e.preventDefault(); guardarSettings(VISUAL_FIELDS); }}>
        {VISUAL_FIELDS.map((f) => <div className={f.type === 'checkbox' ? 'form-check mb-3' : 'mb-3'} key={f.clave}>
          {renderSetting(f)}
          <label className={f.type === 'checkbox' ? 'form-check-label' : 'form-label small fw-semibold ms-2'} htmlFor={'set_' + f.clave}>{f.label}</label>
        </div>)}
        <FormButtons busy={busy} saveLabel="Guardar visual" onCancel={() => load()} />
      </form>
    </>}

    {tab === 'seguridad' && <>
      <PageHeader title="Configuración de seguridad" subtitle="Estos valores son leídos por el backend en cada petición." />
      <form className="gaso-card p-3" onSubmit={(e) => { e.preventDefault(); guardarSettings(SECURITY_FIELDS); }}>
        {SECURITY_FIELDS.map((f) => <div className={f.type === 'checkbox' ? 'form-check mb-3' : 'mb-3'} key={f.clave}>
          {renderSetting(f)}
          <label className={f.type === 'checkbox' ? 'form-check-label' : 'form-label small fw-semibold ms-2'} htmlFor={'set_' + f.clave}>{f.label}</label>
        </div>)}
        <FormButtons busy={busy} saveLabel="Guardar seguridad" onCancel={() => load()} />
      </form>
    </>}

    {tab === 'cambios' && <>
      <PageHeader title="Bitácora de cambios del proyecto" subtitle="Mejoras, funciones nuevas, funciones retiradas y correcciones." />
      <form className="gaso-card p-3 mb-3" onSubmit={guardarCambio}>
        <div className="row g-3">
          <div className="col-md-2"><label className="form-label small">Versión</label>
            <input className="form-control form-control-sm" value={cambioForm.version} onChange={(e) => setCambioForm(Object.assign({}, cambioForm, { version: e.target.value }))} /></div>
          <div className="col-md-3"><label className="form-label small">Tipo</label>
            <select className="form-select form-select-sm" value={cambioForm.tipo} onChange={(e) => setCambioForm(Object.assign({}, cambioForm, { tipo: e.target.value }))}>
              <option value="mejora">mejora</option><option value="funcion_nueva">función nueva</option>
              <option value="funcion_eliminada">función eliminada</option><option value="correccion">corrección</option>
              <option value="seguridad">seguridad</option>
            </select></div>
          <div className="col-md-7"><label className="form-label small">Título</label>
            <input className="form-control form-control-sm" value={cambioForm.titulo} onChange={(e) => setCambioForm(Object.assign({}, cambioForm, { titulo: e.target.value }))} /></div>
          <div className="col-12"><label className="form-label small">Detalle</label>
            <textarea className="form-control form-control-sm" rows="2" value={cambioForm.detalle} onChange={(e) => setCambioForm(Object.assign({}, cambioForm, { detalle: e.target.value }))} /></div>
        </div>
        <div className="mt-3"><FormButtons busy={busy} saveLabel="Añadir cambio" onCancel={() => setCambioForm(Object.assign({}, cambioForm, { titulo: '', detalle: '' }))} /></div>
      </form>
      <div className="gaso-card p-3"><DataTable
        columns={[
          { name: 'created_at', label: 'Fecha', render: fmtDate },
          { name: 'version', label: 'Versión' },
          { name: 'tipo', label: 'Tipo', render: (v) => <Badge>{v}</Badge> },
          { name: 'titulo', label: 'Cambio' },
          { name: 'autor', label: 'Autor' },
        ]} rows={changelog} emptyText="Sin cambios registrados." /></div>
    </>}

    {tab === 'plan' && <>
      <PageHeader title="Plan de mejoras · próxima demostración"
        subtitle={'Pendientes: ' + (planesResumen.pendiente || 0) + ' · en progreso: ' + (planesResumen.en_progreso || 0) + ' · listos: ' + (planesResumen.listo || 0)} />
      <form className="gaso-card p-3 mb-3" onSubmit={guardarPlan}>
        <div className="row g-3">
          <div className="col-md-2"><label className="form-label small">Demo</label>
            <input className="form-control form-control-sm" value={planForm.demo_target} onChange={(e) => setPlanForm(Object.assign({}, planForm, { demo_target: e.target.value }))} /></div>
          <div className="col-md-1"><label className="form-label small">Orden</label>
            <input type="number" className="form-control form-control-sm" value={planForm.orden} onChange={(e) => setPlanForm(Object.assign({}, planForm, { orden: e.target.value }))} /></div>
          <div className="col-md-5"><label className="form-label small">Título</label>
            <input className="form-control form-control-sm" value={planForm.titulo} onChange={(e) => setPlanForm(Object.assign({}, planForm, { titulo: e.target.value }))} /></div>
          <div className="col-md-4"><label className="form-label small">Estado</label>
            <select className="form-select form-select-sm" value={planForm.estado} onChange={(e) => setPlanForm(Object.assign({}, planForm, { estado: e.target.value }))}>
              <option value="pendiente">pendiente</option><option value="en_progreso">en progreso</option><option value="listo">listo</option>
            </select></div>
          <div className="col-12"><label className="form-label small">Detalle</label>
            <textarea className="form-control form-control-sm" rows="2" value={planForm.detalle} onChange={(e) => setPlanForm(Object.assign({}, planForm, { detalle: e.target.value }))} /></div>
        </div>
        <div className="mt-3"><FormButtons busy={busy} saveLabel="Añadir mejora" onCancel={() => setPlanForm(Object.assign({}, planForm, { titulo: '', detalle: '' }))} /></div>
      </form>
      <div className="gaso-card p-3"><DataTable
        columns={[
          { name: 'orden', label: '#' },
          { name: 'demo_target', label: 'Demo' },
          { name: 'titulo', label: 'Mejora' },
          { name: 'detalle', label: 'Detalle' },
          { name: 'estado', label: 'Estado', render: (v) => <Badge>{v}</Badge> },
        ]}
        rows={plan}
        actions={(row) => <select className="form-select form-select-sm" style={{ width: '8rem' }} value={row.estado}
          onChange={(e) => cambiarEstadoPlan(row, e.target.value)}>
          <option value="pendiente">pendiente</option><option value="en_progreso">en progreso</option><option value="listo">listo</option>
        </select>}
        emptyText="Sin mejoras planificadas." /></div>
    </>}

    {tab === 'db' && <>
      <PageHeader title="Vistas rápidas de BD" subtitle="Panel solo web para inspeccionar la base sin tocar datos. Las vistas son de solo lectura." actions={<button className="btn btn-accent btn-sm" disabled={busy} onClick={generarVistasDb}>{busy ? 'Generando…' : 'Crear/actualizar vistas'}</button>} />
      {!dbViews.available && <AlertBox kind="warning" message={'No se pudieron listar vistas: ' + (dbViews.error || 'error desconocido')} />}
      <div className="row g-3">
        {(dbViews.items || []).map((v) => <div className="col-12" key={v.name}>
          <div className="gaso-card p-3">
            <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
              <div><div className="gaso-section-title">{v.label}</div><div className="gaso-muted small gaso-mono">{v.name}</div></div>
              <Badge>{v.exists ? (String(v.rows ?? 0) + ' filas') : 'no existe'}</Badge>
            </div>
            {v.exists ? <div className="gaso-table-wrap"><DataTable
              columns={(v.preview && v.preview.length ? Object.keys(v.preview[0]) : []).slice(0, 8).map((k) => ({ name: k, label: k }))}
              rows={v.preview || []}
              emptyText="La vista existe pero no devolvió filas." /></div>
              : <div className="gaso-muted small">Genere las vistas para habilitar esta consulta rápida.</div>}
          </div>
        </div>)}
      </div>
    </>}

    {tab === 'fichas' && <>
      <PageHeader title="Confección de ficha de costo" subtitle="Cálculo en servidor · CUP · contrato gaso.ficha.costo.v1" />
      <form className="gaso-card p-3 mb-3" onSubmit={guardarFicha}>
        <div className="row g-3">
          <div className="col-md-6"><label className="form-label small">Título *</label>
            <input className="form-control form-control-sm" value={sheetForm.titulo} onChange={(e) => setSheetForm(Object.assign({}, sheetForm, { titulo: e.target.value }))} /></div>
          <div className="col-md-3"><label className="form-label small">Fecha</label>
            <input type="date" className="form-control form-control-sm" value={sheetForm.fecha} onChange={(e) => setSheetForm(Object.assign({}, sheetForm, { fecha: e.target.value }))} /></div>
          <div className="col-md-3"><label className="form-label small">Movimiento aprobado</label>
            <select className="form-select form-select-sm" defaultValue="" onChange={(e) => usarAprobado(e.target.value)}>
              <option value="">— opcional —</option>
              {aprobados.map((x) => <option key={x.id} value={x.id}>#{x.id} · {x.placa} · {num(x.litros)} L · {money(x.importe_cup)}</option>)}
            </select></div>
          <div className="col-md-3"><label className="form-label small">Centro de costo</label>
            <input className="form-control form-control-sm" value={sheetForm.centro_costo} onChange={(e) => setSheetForm(Object.assign({}, sheetForm, { centro_costo: e.target.value }))} /></div>
          <div className="col-md-3"><label className="form-label small">Placa</label>
            <input className="form-control form-control-sm" value={sheetForm.placa} onChange={(e) => setSheetForm(Object.assign({}, sheetForm, { placa: e.target.value }))} /></div>
          <div className="col-md-2"><label className="form-label small">Litros *</label>
            <input type="number" step="0.01" className="form-control form-control-sm" value={sheetForm.litros} onChange={(e) => setSheetForm(Object.assign({}, sheetForm, { litros: e.target.value }))} /></div>
          <div className="col-md-2"><label className="form-label small">CUP / litro *</label>
            <input type="number" step="0.0001" className="form-control form-control-sm" value={sheetForm.precio_cup_litro} onChange={(e) => setSheetForm(Object.assign({}, sheetForm, { precio_cup_litro: e.target.value }))} /></div>
          <div className="col-md-1"><label className="form-label small">Gastos %</label>
            <input type="number" step="0.01" className="form-control form-control-sm" value={sheetForm.gastos_pct} onChange={(e) => setSheetForm(Object.assign({}, sheetForm, { gastos_pct: e.target.value }))} /></div>
          <div className="col-md-1"><label className="form-label small">Margen %</label>
            <input type="number" step="0.01" className="form-control form-control-sm" value={sheetForm.margen_pct} onChange={(e) => setSheetForm(Object.assign({}, sheetForm, { margen_pct: e.target.value }))} /></div>
          <div className="col-12"><label className="form-label small">Notas</label>
            <textarea className="form-control form-control-sm" rows="2" value={sheetForm.notas} onChange={(e) => setSheetForm(Object.assign({}, sheetForm, { notas: e.target.value }))} /></div>
        </div>
        <div className="row g-3 mt-2">
          <div className="col-md-2"><div className="gaso-card gaso-kpi p-2"><div className="label">Combustible</div><div className="value h6">{money(calc.combustible)}</div></div></div>
          <div className="col-md-2"><div className="gaso-card gaso-kpi p-2"><div className="label">Gastos</div><div className="value h6">{money(calc.gastos)}</div></div></div>
          <div className="col-md-2"><div className="gaso-card gaso-kpi p-2"><div className="label">Subtotal</div><div className="value h6">{money(calc.subtotal)}</div></div></div>
          <div className="col-md-2"><div className="gaso-card gaso-kpi p-2"><div className="label">Margen</div><div className="value h6">{money(calc.margen)}</div></div></div>
          <div className="col-md-2"><div className="gaso-card gaso-kpi p-2"><div className="label">Total</div><div className="value h6">{money(calc.total)}</div></div></div>
          <div className="col-md-2"><div className="gaso-card gaso-kpi p-2"><div className="label">CUP / L</div><div className="value h6">{num(calc.costo_litro, 4)}</div></div></div>
        </div>
        <div className="mt-3"><FormButtons busy={busy} saveLabel="Guardar ficha" onCancel={() => setSheetForm(Object.assign({}, sheetForm, { titulo: '', litros: '', precio_cup_litro: '', notas: '' }))} /></div>
      </form>
      <PageHeader title="Fichas guardadas" subtitle="Imprimir o eliminar." />
      <div className="gaso-card p-3"><DataTable
        columns={[
          { name: 'created_at', label: 'Fecha', render: fmtDate },
          { name: 'titulo', label: 'Ficha' },
          { name: 'centro_costo', label: 'Centro' },
          { name: 'placa', label: 'Placa' },
          { name: 'litros', label: 'Litros', render: (v) => num(v) },
          { name: 'total', label: 'Total', render: (v) => money(v) },
          { name: 'costo_litro', label: 'CUP/L', render: (v) => num(v, 4) },
        ]}
        rows={sheets}
        actions={(row) => <div className="d-flex gap-2 justify-content-end no-print">
          <button className="btn btn-sm btn-outline-secondary" onClick={() => imprimirFicha(row)}>Imprimir</button>
          <button className="btn btn-sm btn-outline-danger" onClick={() => borrarFicha(row)}>Eliminar</button>
        </div>}
        emptyText="No hay fichas guardadas." /></div>
      {printSheet && <div className="gaso-card p-3 mt-3 gaso-print-sheet">
        <h2 className="gaso-section-title">{printSheet.titulo}</h2>
        <p className="gaso-muted small mb-2">Fecha {fmtDate(printSheet.fecha)} · Centro {printSheet.centro_costo || '—'} · Placa {printSheet.placa || '—'}</p>
        <div className="row g-2">
          <div className="col-md-3">Litros: <strong>{num(printSheet.litros)}</strong></div>
          <div className="col-md-3">CUP/litro: <strong>{num(printSheet.precio_cup_litro, 4)}</strong></div>
          <div className="col-md-3">Gastos %: <strong>{num(printSheet.gastos_pct)}</strong></div>
          <div className="col-md-3">Margen %: <strong>{num(printSheet.margen_pct)}</strong></div>
          <div className="col-md-3">Combustible: <strong>{money(printSheet.combustible)}</strong></div>
          <div className="col-md-3">Gastos: <strong>{money(printSheet.gastos)}</strong></div>
          <div className="col-md-3">Subtotal: <strong>{money(printSheet.subtotal)}</strong></div>
          <div className="col-md-3">Margen: <strong>{money(printSheet.margen)}</strong></div>
          <div className="col-md-6"><h3 className="h5 mt-2">Total: {money(printSheet.total)}</h3></div>
          <div className="col-md-6"><h3 className="h5 mt-2">Costo por litro: {num(printSheet.costo_litro, 4)} CUP</h3></div>
        </div>
        {printSheet.notas && <p className="small mt-2"><strong>Notas:</strong> {printSheet.notas}</p>}
        <p className="gaso-muted small mt-3 mb-0">Emitido por {CFG.OWNER} · {CFG.ORG} · sin PAN y con aprobación humana antes del tablero ISDE.</p>
      </div>}
    </>}
  </>;
}

/* --------------------------------- app --------------------------------- */

const NAV = [
  { key: 'panel', label: 'Panel', icon: '▦', roles: [] },
  { key: 'consumos-nuevo', label: 'Repostaje', icon: '⛽', roles: ['operator'] },
  { key: 'asignaciones-nuevo', label: 'Asignación', icon: '↗', roles: ['operator'] },
  { key: 'consumos', label: 'Consumos', icon: '≡', roles: [] },
  { key: 'asignaciones', label: 'Asignaciones', icon: '⇄', roles: [] },
  { key: 'canonical', label: 'Canónica', icon: '✓', roles: [] },
  { key: 'vehicles', label: 'Vehículos', icon: '🚚', roles: [] },
  { key: 'drivers', label: 'Conductores', icon: '👤', roles: [] },
  { key: 'cards', label: 'Tarjetas', icon: '💳', roles: [] },
  { key: 'recharges', label: 'Recargas', icon: '➕', roles: [] },
  { key: 'reports', label: 'Informes', icon: '📊', roles: [] },
  { key: 'rates', label: 'Tasas', icon: '¤', roles: ['admin'] },
  { key: 'card-types', label: 'Tipos tarjeta', icon: '◇', roles: ['admin'] },
  { key: 'currencies', label: 'Monedas', icon: '₴', roles: ['admin'] },
  { key: 'users', label: 'Usuarios', icon: '⚙', roles: ['admin'] },
  { key: 'tenants', label: 'Empresas', icon: '▤', roles: ['superadmin'] },
  { key: 'control', label: 'Consola de control', icon: '⚑', roles: ['superadmin'], webOnly: true },
];

function RechargesView(props) {
  const { app, refreshKey } = props;
  const [items, setItems] = useState([]);
  const [cards, setCards] = useState([]);
  const [currencies, setCurrencies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ card_id: '', amount: '', currency_code: 'CUP', exchange_rate: '', recharged_at: '', reference: '', notes: '', is_initial: false });
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    let alive = true;
    setLoading(true); setError('');
    Promise.all([api.recharges(), api.list('cards'), api.catalogs()]).then(([r, c, cat]) => {
      if (!alive) return;
      setItems(r.items || []);
      setCards(c.items || []);
      setCurrencies(cat.currencies || []);
    }).catch((e) => { if (alive) setError(msgError(e)); }).finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [refreshKey]);

  async function guardar(e) {
    e.preventDefault(); setError('');
    const errs = {};
    if (!form.card_id) errs.card_id = 'Seleccione una tarjeta.';
    if (!form.amount || Number(form.amount) <= 0) errs.amount = 'Monto debe ser mayor que 0.';
    setFieldErrors(errs);
    if (Object.keys(errs).length) return;
    setSaving(true);
    try {
      await api.createRecharge(Object.assign({}, form, { csrf: app.session.csrf }));
      app.notify('Recarga registrada');
      setForm({ card_id: '', amount: '', currency_code: 'CUP', exchange_rate: '', recharged_at: '', reference: '', notes: '', is_initial: false });
      setFieldErrors({});
      const r = await api.recharges(); setItems(r.items || []);
      app.refresh();
    } catch (err) { applyApiError(err, setError, setFieldErrors); } finally { setSaving(false); }
  }

  async function anular(id) {
    if (!window.confirm('¿Anular esta recarga y ajustar el saldo de la tarjeta?')) return;
    try { await api.deleteRecharge(id, app.session.csrf); app.notify('Recarga anulada'); const r = await api.recharges(); setItems(r.items || []); app.refresh(); }
    catch (err) { app.notify(msgError(err)); }
  }

  if (loading) return <Loading text="Cargando recargas…" />;
  return <>
    <PageHeader title="Recargas de tarjetas" subtitle="Carga operativa de saldo. No usa PAN; queda auditada y ajusta el saldo declarado de la tarjeta." />
    {error && <AlertBox message={error} />}
    <div className="row g-3">
      <div className="col-lg-4"><div className="gaso-card p-3"><h2 className="gaso-section-title">Nueva recarga</h2>
        <form onSubmit={guardar} className="row g-2">
          <div className="col-12"><label className="form-label small fw-semibold">Tarjeta</label>
            <select className={'form-select' + (fieldErrors.card_id ? ' is-invalid':'')} value={form.card_id} onChange={(e)=>{const card=cards.find((c)=>String(c.id)===String(e.target.value)); setForm({...form,card_id:e.target.value,currency_code:card ? (card.currency_code||'CUP') : form.currency_code}); if(fieldErrors.card_id) setFieldErrors({...fieldErrors,card_id:null});}} required>
              <option value="">Seleccione...</option>
              {cards.map((c)=> <option key={c.id} value={c.id}>**** {c.card_last4} {c.issuer ? '· '+c.issuer : ''} · {num(c.balance)} {c.currency_code||'CUP'}</option>)}
            </select>{fieldErrors.card_id && <div className="invalid-feedback d-block small">{fieldErrors.card_id}</div>}</div>
          <div className="col-md-6"><label className="form-label small fw-semibold">Monto</label><input className={'form-control' + (fieldErrors.amount ? ' is-invalid':'')} type="number" min="0.01" step="0.01" value={form.amount} onChange={(e)=>{setForm({...form,amount:e.target.value}); if(fieldErrors.amount) setFieldErrors({...fieldErrors,amount:null});}} required />{fieldErrors.amount && <div className="invalid-feedback d-block small">{fieldErrors.amount}</div>}</div>
          <div className="col-md-6"><label className="form-label small fw-semibold">Moneda</label>
            <select className="form-select" value={form.currency_code} onChange={(e)=>setForm({...form,currency_code:e.target.value})} required>
              {(currencies.length ? currencies : [{code:'CUP',name:'Peso cubano'},{code:'USD',name:'Dólar'},{code:'MLC',name:'MLC'}]).map((c)=><option key={c.code} value={c.code}>{c.code} · {c.name}</option>)}
            </select></div>
          <div className="col-md-6"><label className="form-label small fw-semibold">Tasa CUP (opcional)</label><input className="form-control" type="number" min="0.000001" step="0.000001" value={form.exchange_rate} onChange={(e)=>setForm({...form,exchange_rate:e.target.value})} placeholder="Se toma de Tipos de cambio" /></div>
          <div className="col-md-6"><label className="form-label small fw-semibold">Fecha/hora</label><input className="form-control" type="datetime-local" value={form.recharged_at} onChange={(e)=>setForm({...form,recharged_at:e.target.value})} /></div>
          <div className="col-12"><label className="form-label small fw-semibold">Referencia</label><input className="form-control" value={form.reference} onChange={(e)=>setForm({...form,reference:e.target.value})} maxLength="80" placeholder="Acta, ticket o comprobante" /></div>
          <div className="col-12"><label className="form-label small fw-semibold">Notas</label><input className="form-control" value={form.notes} onChange={(e)=>setForm({...form,notes:e.target.value})} maxLength="255" /></div>
          <div className="col-12"><label className="form-check small"><input className="form-check-input" type="checkbox" checked={form.is_initial} onChange={(e)=>setForm({...form,is_initial:e.target.checked})} /> <span className="form-check-label">Carga inicial</span></label></div>
          <div className="col-12"><button className="btn btn-accent w-100" disabled={saving}>{saving ? 'Guardando…' : 'Registrar recarga'}</button></div>
        </form></div></div>
      <div className="col-lg-8"><div className="gaso-card p-3"><h2 className="gaso-section-title">Historial</h2>
        <DataTable columns={[
          { name: 'recharged_at', label: 'Fecha', render: (r)=>fmtDate(r.recharged_at) },
          { name: 'card_last4', label: 'Tarjeta', render: (r)=>`**** ${r.card_last4} ${r.issuer||''}` },
          { name: 'amount', label: 'Monto', render: (r)=>num(r.amount) + ' ' + (r.currency_code||'') },
          { name: 'amount_local', label: 'Equivalente CUP', render: (r)=>money(r.amount_local) },
          { name: 'final_balance', label: 'Saldo final', render: (r)=>num(r.final_balance) },
          { name: 'status', label: 'Estado', render: (r)=> <Badge>{r.status}</Badge> },
        ]} rows={items} actions={(r)=> r.status==='activa' && app.can('operator') ? <button className="btn btn-sm btn-outline-danger" onClick={()=>anular(r.id)}>Anular</button> : null} emptyText="No hay recargas." />
      </div></div>
    </div>
  </>;
}

function App() {
  const [session, setSession] = useState(null);
  const [booting, setBooting] = useState(true);
  const [bootError, setBootError] = useState('');
  const [nav, setNav] = useState('panel');
  const [flash, setFlash] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let alive = true;
    api.session().then((s) => { if (alive) { setSession(s); setBootError(''); } })
      .catch((e) => { if (alive) setBootError(msgError(e)); })
      .finally(() => { if (alive) setBooting(false); });
    return () => { alive = false; };
  }, []);

  // La consola visual guarda preferencias que el backend devuelve en /session.
  useEffect(() => {
    const visual = (session && session.visual) || {};
    const color = /^#[0-9a-f]{6}$/i.test(String(visual.accent || ''))
      ? visual.accent : '#0f766e';
    document.documentElement.style.setProperty('--gaso-accent', color);
    document.documentElement.style.setProperty('--gaso-accent-soft', mezclarColor(color, '#ffffff', 0.86));
    document.body.classList.toggle('gaso-compact', !!visual.compactas);
    document.body.classList.toggle('gaso-no-footer', visual.mostrar_pie === false);
  }, [session]);

  const app = {
    session: session || { csrf: '', contrato: '', empresa: null, usuario: null },
    setSession: (s) => { setSession(s); setNav('panel'); setRefreshKey((k) => k + 1); },
    notify: (m) => { setFlash(m); setTimeout(() => setFlash(''), 4500); },
    go: (k) => { setNav(k); window.scrollTo(0, 0); },
    can: (rol) => {
      const order = { superadmin: 4, admin: 3, operator: 2, auditor: 1 };
      const actual = session && session.usuario ? session.usuario.role : '';
      return (order[actual] || 0) >= (order[rol] || 99);
    },
    refresh: () => setRefreshKey((k) => k + 1),
  };

  async function logout() {
    try { await api.logout(app.session.csrf); } catch (_) { /* se cierra igual */ }
    try { const s = await api.session(); setSession(s); setNav('panel'); } catch (_) { setSession(null); }
  }
  async function selectTenant(e) {
    const id = e.target.value;
    if (!id) return;
    try {
      const r = await api.selectTenant(Number(id), app.session.csrf);
      app.notify('Empresa activa: ' + r.empresa.name);
      await api.session().then(setSession);
      app.refresh();
    } catch (err) { app.notify(msgError(err)); }
  }

  function renderPage() {
    switch (nav) {
      case 'panel': return <DashboardView app={app} />;
      case 'consumos-nuevo': return <MovimientoForm app={app} kind="transactions" refreshKey={refreshKey} />;
      case 'asignaciones-nuevo': return <MovimientoForm app={app} kind="allocations" refreshKey={refreshKey} />;
      case 'consumos': return <MovimientosView app={app} kind="transactions" refreshKey={refreshKey} />;
      case 'asignaciones': return <MovimientosView app={app} kind="allocations" refreshKey={refreshKey} />;
      case 'canonical': return <CanonicalView app={app} refreshKey={refreshKey} />;
      case 'reports': return <ReportsView app={app} />;
      case 'rates': return <CrudView app={app} resource="rates" refreshKey={refreshKey} />;
      case 'card-types': return <CrudView app={app} resource="card-types" refreshKey={refreshKey} />;
      case 'currencies': return <CrudView app={app} resource="currencies" refreshKey={refreshKey} />;
      case 'users': return <CrudView app={app} resource="users" refreshKey={refreshKey} />;
      case 'tenants': return <CrudView app={app} resource="tenants" refreshKey={refreshKey} />;
      case 'control': return CFG.CONTROL_WEB_ONLY
        ? <ControlView app={app} refreshKey={refreshKey} />
        : <AlertBox kind="warning" message="La consola de control no está disponible en este cliente." />;
      case 'vehicles': return <CrudView app={app} resource="vehicles" refreshKey={refreshKey} />;
      case 'drivers': return <CrudView app={app} resource="drivers" refreshKey={refreshKey} />;
      case 'cards': return <CrudView app={app} resource="cards" refreshKey={refreshKey} />;
      case 'recharges': return <RechargesView app={app} refreshKey={refreshKey} />;
      default: return <DashboardView app={app} />;
    }
  }

  if (booting) return <div className="container py-5"><Loading text="Conectando con Gaso…" /></div>;
  if (bootError) return <div className="container py-5"><AlertBox message={bootError} kind="danger" /></div>;
  if (!session || !session.autenticado) return <LoginView app={app} />;

  const visibleNav = NAV.filter((item) =>
    (!item.webOnly || CFG.CONTROL_WEB_ONLY) &&
    (!item.roles.length || item.roles.some((r) => app.can(r)))
  );
  const u = session.usuario || {};

  return <div className="gaso-shell">
    <header className="gaso-topbar">
      <div className="container-xxl py-3">
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
          <a className="gaso-brand text-decoration-none" href="#" onClick={(e) => { e.preventDefault(); app.go('panel'); }}>
            Gaso<span>.</span><small>{CFG.ORG}</small>
          </a>
          <div className="d-flex flex-wrap align-items-center gap-2 no-print">
            <label className="visually-hidden" htmlFor="tenant-select">Empresa activa</label>
            <select id="tenant-select" className="form-select form-select-sm" style={{ width: 'auto', maxWidth: '18rem' }} value={session.empresa ? String(session.empresa.id) : ''} onChange={selectTenant}>
              <option value="">— seleccionar empresa —</option>
              {(session.empresas || []).map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
            <span className="small gaso-muted d-none d-md-inline">{u.full_name || u.username} · <Badge>{u.role}</Badge></span>
            <button className="btn btn-sm btn-outline-secondary" onClick={logout}>Salir</button>
          </div>
        </div>
        <nav className="nav gaso-nav mt-3 no-print" aria-label="Secciones de Gaso">
          {visibleNav.map((item) => <button key={item.key}
            className={'nav-link btn btn-link ' + (nav === item.key ? 'active' : '')}
            onClick={() => app.go(item.key)}>
            <span className="me-1">{item.icon}</span>{item.label}
          </button>)}
        </nav>
      </div>
    </header>
    <main className="gaso-main">
      {flash && <AlertBox message={flash} kind="success" />}
      {renderPage()}
    </main>
    {!(session && session.visual && session.visual.mostrar_pie === false) &&
      <footer className="gaso-footer">
        Desarrollado por <strong>{CFG.OWNER}</strong> · {CFG.CONTACT} · {CFG.ORG} · {CFG.YEAR}. Sin PAN, sin telemetría y con aprobación humana antes del tablero ISDE.
      </footer>}
  </div>;
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
