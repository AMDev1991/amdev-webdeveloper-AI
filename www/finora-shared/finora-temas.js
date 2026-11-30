/* Finora by amdev · selector flotante de aspecto + menús desplegables + modo demo/final */
(() => {
  'use strict';

  const KEY_THEME = 'finora_tema';
  const KEY_MODE = 'finora_modo';
  const THEMES = {
    claro: { label: 'Claro', note: 'Azul noche, menta y dorado' },
    amdev: { label: 'amdev', note: 'Negro y rojo del sitio de amdev' },
    amui: { label: 'AMUI', note: 'Framework AMUI: componentes y panel' }
  };
  const MODES = { demo: 'Demo', final: 'Producto final' };

  const root = document.documentElement;
  const store = {
    get(key) { try { return localStorage.getItem(key); } catch { return null; } },
    set(key, value) { try { localStorage.setItem(key, value); } catch { /* modo privado */ } }
  };

  function currentTheme() {
    const value = store.get(KEY_THEME);
    return THEMES[value] ? value : null;
  }

  function currentMode() {
    const value = store.get(KEY_MODE);
    return MODES[value] ? value : 'demo';
  }

  function hasModeSwitch() {
    return Boolean(document.querySelector('[data-mode-switch]'));
  }

  /* ---------- interfaz inyectada ---------- */
  function buildChooser() {
    const modeRow = hasModeSwitch() ? `
      <div class="ft-modes">
        <span class="ft-modes-label">Vista del producto</span>
        <div class="ft-segment" role="group" aria-label="Vista del producto">
          <button type="button" data-mode-choice="demo" aria-pressed="false">Demo</button>
          <button type="button" data-mode-choice="final" aria-pressed="false">Producto final</button>
        </div>
      </div>` : '';

    const chooser = document.createElement('div');
    chooser.id = 'finora-theme-chooser';
    chooser.className = 'ft-chooser';
    chooser.setAttribute('role', 'dialog');
    chooser.setAttribute('aria-modal', 'true');
    chooser.setAttribute('aria-labelledby', 'ft-title');
    chooser.innerHTML = `
      <div class="ft-backdrop" data-theme-close></div>
      <div class="ft-dialog">
        <button class="ft-close" type="button" data-theme-close aria-label="Cerrar selector de aspecto">×</button>
        <p class="ft-kicker">Finora by amdev · personaliza tu experiencia</p>
        <h2 id="ft-title">Elige el aspecto de Finora</h2>
        <p class="ft-lead">Un mismo producto, tres formas de verlo. Puedes cambiar cuando quieras desde la esquina inferior derecha.</p>
        <div class="ft-options">
          <button type="button" class="ft-option" data-theme-choice="claro" aria-pressed="false">
            <span class="ft-swatch ft-swatch--claro" aria-hidden="true"><i></i><i></i><i></i></span>
            <strong>Claro</strong>
            <small>El aspecto actual: azul noche, menta y dorado. Pensado para ventas.</small>
          </button>
          <button type="button" class="ft-option" data-theme-choice="amdev" aria-pressed="false">
            <span class="ft-swatch ft-swatch--amdev" aria-hidden="true"><i></i><i></i><i></i></span>
            <strong>amdev</strong>
            <small>El negro <code>#050505</code> y rojo <code>#e31837</code> del sitio de amdev.</small>
          </button>
          <button type="button" class="ft-option" data-theme-choice="amui" aria-pressed="false">
            <span class="ft-swatch ft-swatch--amui" aria-hidden="true"><i></i><i></i><i></i></span>
            <strong>AMUI</strong>
            <small>El framework de amdev: tarjetas, badges y panel con estilo de sistema.</small>
          </button>
        </div>
        ${modeRow}
        <div class="ft-foot">
          <span>La elección se guarda solo en este dispositivo.</span>
          <button type="button" data-theme-close>Ahora no</button>
        </div>
      </div>`;
    document.body.appendChild(chooser);

    const launcher = document.createElement('button');
    launcher.id = 'finora-theme-launch';
    launcher.className = 'ft-launch';
    launcher.type = 'button';
    launcher.setAttribute('data-theme-open', '');
    launcher.setAttribute('aria-label', 'Cambiar aspecto de Finora');
    launcher.innerHTML = `<span class="ft-launch-dot" aria-hidden="true"></span><span data-theme-label>Aspecto: Claro</span><span class="ft-mode-tag" data-mode-tag hidden>Demo</span>`;
    document.body.appendChild(launcher);
  }

  /* ---------- estado ---------- */
  function syncUI() {
    const theme = currentTheme() || 'claro';
    const mode = currentMode();

    document.querySelectorAll('[data-theme-choice]').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.themeChoice === theme));
    });
    document.querySelectorAll('[data-mode-choice]').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.modeChoice === mode));
    });
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', theme === 'claro' ? '#071426' : '#050505');

    const label = document.querySelector('[data-theme-label]');
    if (label) label.textContent = `Aspecto: ${THEMES[theme].label}`;
    const tag = document.querySelector('[data-mode-tag]');
    if (tag) { tag.textContent = MODES[mode]; tag.hidden = !hasModeSwitch(); }
    document.querySelectorAll('[data-mode-toggle]').forEach((b) => {
      if (b.textContent) b.textContent = mode === 'demo' ? 'Ver producto final' : 'Volver a la demo';
    });
  }

  function applyTheme(theme, persist = true) {
    if (!THEMES[theme]) return;
    root.dataset.finoraTheme = theme;
    if (persist) store.set(KEY_THEME, theme);
    syncUI();
  }

  function applyMode(mode, persist = true) {
    if (!MODES[mode]) return;
    root.dataset.finoraMode = mode;
    if (persist) store.set(KEY_MODE, mode);
    syncUI();
    document.dispatchEvent(new CustomEvent('finora:mode', { detail: { mode } }));
  }

  /* ---------- selector flotante ---------- */
  let lastFocused = null;

  function openChooser() {
    const chooser = document.getElementById('finora-theme-chooser');
    if (!chooser) return;
    lastFocused = document.activeElement;
    chooser.classList.add('is-open');
    syncUI();
    const selected = chooser.querySelector('[data-theme-choice][aria-pressed="true"]') || chooser.querySelector('[data-theme-choice]');
    if (selected) selected.focus();
  }

  function closeChooser() {
    const chooser = document.getElementById('finora-theme-chooser');
    if (!chooser || !chooser.classList.contains('is-open')) return;
    chooser.classList.remove('is-open');
    if (!currentTheme()) applyTheme('claro');
    if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
  }

  /* ---------- menús desplegables ---------- */
  function closeMenus(except) {
    document.querySelectorAll('details.menu-drop[open]').forEach((d) => {
      if (d !== except) d.open = false;
    });
  }

  /* ---------- eventos ---------- */
  document.addEventListener('click', (e) => {
    const target = e.target;

    if (target.closest('[data-theme-open]')) { e.preventDefault(); openChooser(); return; }
    if (target.closest('[data-theme-close]')) { e.preventDefault(); closeChooser(); return; }

    const themeChoice = target.closest('[data-theme-choice]');
    if (themeChoice) {
      e.preventDefault();
      applyTheme(themeChoice.dataset.themeChoice);
      closeChooser();
      return;
    }

    const modeChoice = target.closest('[data-mode-choice]');
    if (modeChoice) {
      e.preventDefault();
      applyMode(modeChoice.dataset.modeChoice);
      return;
    }

    const modeToggle = target.closest('[data-mode-toggle]');
    if (modeToggle) {
      e.preventDefault();
      applyMode(currentMode() === 'demo' ? 'final' : 'demo');
      closeMenus();
      return;
    }

    const menuLink = target.closest('details.menu-drop a, details.menu-drop button');
    if (menuLink) closeMenus();
    else if (!target.closest('details.menu-drop')) closeMenus();
  });

  document.addEventListener('toggle', (e) => {
    if (e.target instanceof HTMLDetailsElement && e.target.classList.contains('menu-drop') && e.target.open) {
      closeMenus(e.target);
    }
  }, true);

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const chooser = document.getElementById('finora-theme-chooser');
    if (chooser?.classList.contains('is-open')) { closeChooser(); return; }
    closeMenus();
  });

  /* ---------- arranque ---------- */
  function init() {
    buildChooser();
    applyTheme(currentTheme() || 'claro', false);
    applyMode(currentMode(), false);
    syncUI();
    if (!currentTheme()) openChooser();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
