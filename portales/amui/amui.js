/* AMUI · interactividad opcional, sin dependencias.
   Incluye: tema, menú, copiar, reveal, tabs, modal, toast y el pack de 25 elementos.
   Convención: data-am-accion="#selector" o data-am-accion (elemento más cercano).
*/
(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const root = document.documentElement;

  const flash = (button, text) => {
    const previous = button.textContent;
    button.textContent = text;
    setTimeout(() => { button.textContent = previous; }, 1500);
  };

  const copyText = async (text) => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (_) { /* se usa el método alternativo */ }
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
    document.body.append(area);
    area.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (_) { /* navegador sin soporte */ }
    area.remove();
    return ok;
  };

  /* ---------- Tema claro / oscuro ---------- */
  const saved = localStorage.getItem('amui-theme');
  if (saved === 'light' || saved === 'dark') root.dataset.theme = saved;

  const currentTheme = () => (root.dataset.theme === 'light' ? 'light' : 'dark');

  const syncThemeUI = () => {
    const theme = currentTheme();
    $$('[data-am-theme]').forEach((button) => {
      button.setAttribute('aria-pressed', String(theme === 'light'));
      const label = $('.am-theme-label', button);
      if (label) label.textContent = theme === 'light' ? 'Modo oscuro' : 'Modo claro';
    });
    $$('[data-am-theme-segment]').forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.amThemeSegment === theme));
    });
  };

  const setTheme = (theme) => {
    if (theme !== 'light' && theme !== 'dark') return;
    root.dataset.theme = theme;
    localStorage.setItem('amui-theme', theme);
    syncThemeUI();
    root.dispatchEvent(new CustomEvent('amui:theme', { detail: { theme } }));
  };

  syncThemeUI();
  $$('[data-am-theme]').forEach((button) => {
    button.addEventListener('click', () => setTheme(currentTheme() === 'light' ? 'dark' : 'light'));
  });
  $$('[data-am-theme-segment]').forEach((button) => {
    button.addEventListener('click', () => setTheme(button.dataset.amThemeSegment));
  });

  /* ---------- Menú móvil ---------- */
  $$('[data-am-menu]').forEach((button) => {
    button.addEventListener('click', () => {
      const menu = $(button.dataset.amMenu);
      if (!menu) return;
      const open = menu.classList.toggle('is-open');
      button.setAttribute('aria-expanded', String(open));
    });
  });

  /* ---------- Copiar código ---------- */
  $$('[data-am-copy]').forEach((button) => {
    button.addEventListener('click', async () => {
      const source = $(button.dataset.amCopy);
      if (!source) return;
      flash(button, (await copyText(source.textContent || '')) ? 'Copiado ✓' : 'No se pudo copiar');
    });
  });
  $$('[data-am-clipboard]').forEach((button) => {
    button.addEventListener('click', async () => {
      const target = button.dataset.amClipboardTarget ? $(button.dataset.amClipboardTarget) : null;
      const text = target ? (target.textContent || '') : (button.dataset.amClipboard || '');
      flash(button, (await copyText(text)) ? 'Copiado ✓' : 'No se pudo copiar');
    });
  });

  /* ---------- Revelado al entrar en pantalla ---------- */
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.1 });
    $$('[data-am-reveal]').forEach((element) => observer.observe(element));
  } else {
    $$('[data-am-reveal]').forEach((element) => element.classList.add('is-visible'));
  }

  /* ---------- Pestañas ---------- */
  $$('[data-am-tabs]').forEach((group) => {
    const buttons = $$('.tab-btn', group);
    const panels = $$('.tab-panel', group);
    const activate = (button) => {
      buttons.forEach((item) => item.setAttribute('aria-selected', String(item === button)));
      panels.forEach((panel) => { panel.hidden = panel.id !== button.dataset.tab; });
    };
    buttons.forEach((button) => button.addEventListener('click', () => activate(button)));
    const initial = buttons.find((button) => button.getAttribute('aria-selected') === 'true') ?? buttons[0];
    if (initial) activate(initial);
  });

  /* ---------- Modal y hoja lateral (<dialog>) ---------- */
  $$('[data-am-open]').forEach((button) => {
    button.addEventListener('click', () => {
      const dialog = $(button.dataset.amOpen);
      if (dialog?.showModal) dialog.showModal();
    });
  });
  $$('dialog').forEach((dialog) => {
    $$('[data-am-close]', dialog).forEach((button) => button.addEventListener('click', () => dialog.close()));
    dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });
  });

  /* ---------- Avisos flotantes (toast) ---------- */
  const toastStack = () => {
    let stack = $('[data-am-toast-stack]');
    if (!stack) {
      stack = document.createElement('div');
      stack.className = 'toast-stack';
      stack.dataset.amToastStack = '';
      document.body.append(stack);
    }
    return stack;
  };
  $$('[data-am-toast]').forEach((button) => {
    button.addEventListener('click', () => {
      const toast = document.createElement('div');
      toast.className = 'toast';
      toast.setAttribute('role', 'status');
      toast.textContent = button.dataset.amToast || 'Listo';
      toastStack().append(toast);
      setTimeout(() => toast.remove(), 3200);
    });
  });

  /* ---------- Cerrar alertas ---------- */
  $$('[data-am-dismiss]').forEach((button) => {
    button.addEventListener('click', () => button.closest('.alert')?.remove());
  });

  /* =======================================================
     PACK INTERACTIVO · 25 elementos
     ======================================================= */

  /* 2 · Cajón lateral */
  let drawerBackdrop = $('[data-am-drawer-backdrop]');
  if (!drawerBackdrop) {
    drawerBackdrop = document.createElement('div');
    drawerBackdrop.className = 'drawer-backdrop';
    drawerBackdrop.dataset.amDrawerBackdrop = '';
    document.body.append(drawerBackdrop);
  }
  let previousOverflow = '';

  const closeDrawer = () => {
    $$('.nav-drawer.is-open').forEach((drawer) => drawer.classList.remove('is-open'));
    drawerBackdrop.classList.remove('is-open');
    document.body.style.overflow = previousOverflow;
    $$('[data-am-drawer-open]').forEach((button) => button.setAttribute('aria-expanded', 'false'));
  };

  $$('[data-am-drawer-open]').forEach((button) => {
    button.addEventListener('click', () => {
      const drawer = $(button.dataset.amDrawerOpen);
      if (!drawer) return;
      previousOverflow = document.body.style.overflow;
      $$('.nav-drawer.is-open').forEach((item) => item.classList.remove('is-open'));
      drawer.classList.add('is-open');
      drawerBackdrop.classList.add('is-open');
      document.body.style.overflow = 'hidden';
      button.setAttribute('aria-expanded', 'true');
      $('a, button', drawer)?.focus();
    });
  });
  $$('[data-am-drawer-close]').forEach((button) => button.addEventListener('click', closeDrawer));
  drawerBackdrop.addEventListener('click', closeDrawer);

  /* 3 · Ventana flotante arrastrable */
  $$('[data-am-window]').forEach((win) => {
    const head = $('.window-head', win);
    const stage = win.closest('.window-stage') || win.parentElement;
    if (!head || !stage) return;
    let dragging = false;
    let startX = 0;
    let startY = 0;
    let originX = 0;
    let originY = 0;

    head.addEventListener('pointerdown', (event) => {
      if (event.target.closest('button')) return;
      dragging = true;
      win.classList.add('is-dragging');
      const winRect = win.getBoundingClientRect();
      const stageRect = stage.getBoundingClientRect();
      originX = winRect.left - stageRect.left;
      originY = winRect.top - stageRect.top;
      startX = event.clientX;
      startY = event.clientY;
      try { head.setPointerCapture(event.pointerId); } catch (_) { /* sin captura */ }
    });

    head.addEventListener('pointermove', (event) => {
      if (!dragging) return;
      const stageRect = stage.getBoundingClientRect();
      const maxX = Math.max(0, stageRect.width - win.offsetWidth);
      const maxY = Math.max(0, stageRect.height - win.offsetHeight);
      const x = Math.max(0, Math.min(maxX, originX + event.clientX - startX));
      const y = Math.max(0, Math.min(maxY, originY + event.clientY - startY));
      win.style.left = `${x}px`;
      win.style.top = `${y}px`;
      win.style.setProperty('inset-inline-start', 'auto');
      win.style.setProperty('inset-block-start', 'auto');
    });

    const stop = (event) => {
      if (!dragging) return;
      dragging = false;
      win.classList.remove('is-dragging');
      try { head.releasePointerCapture(event.pointerId); } catch (_) { /* ya liberado */ }
    };
    head.addEventListener('pointerup', stop);
    head.addEventListener('pointercancel', stop);
  });
  $$('[data-am-window-close]').forEach((button) => {
    button.addEventListener('click', () => button.closest('[data-am-window]')?.remove());
  });

  /* 4-7 · Paneles flotantes, menú, confirmación y contextual */
  const closeFloats = (except) => {
    $$('.float.is-open').forEach((float) => { if (float !== except) float.classList.remove('is-open'); });
    $$('.float-panel.is-open').forEach((panel) => { if (panel !== except) panel.classList.remove('is-open'); });
  };

  $$('[data-am-float]').forEach((button) => {
    button.addEventListener('click', (event) => {
      event.stopPropagation();
      const target = button.dataset.amFloat ? $(button.dataset.amFloat) : button.closest('.float');
      if (!target) return;
      const open = !target.classList.contains('is-open');
      closeFloats(target);
      target.classList.toggle('is-open', open);
      button.setAttribute('aria-expanded', String(open));
    });
  });
  $$('.float').forEach((float) => float.addEventListener('click', (event) => event.stopPropagation()));
  document.addEventListener('click', () => closeFloats());
  $$('.component-toolbar a').forEach((link) => link.addEventListener('click', () => closeFloats()));
  /* Menú de cabecera: al elegir un destino se cierran los paneles y el menú móvil */
  $$('.site-header a').forEach((link) => {
    link.addEventListener('click', () => {
      closeFloats();
      const nav = link.closest('.nav-links');
      if (!nav || !nav.classList.contains('is-open')) return;
      nav.classList.remove('is-open');
      const toggle = $('[data-am-menu]', nav.parentElement);
      if (toggle) toggle.setAttribute('aria-expanded', 'false');
    });
  });

  $$('[data-am-popconfirm]').forEach((button) => {
    button.addEventListener('click', () => {
      const message = button.dataset.amPopconfirm || 'Acción confirmada';
      button.closest('.float, .float-panel')?.classList.remove('is-open');
      button.dispatchEvent(new CustomEvent('amui:confirm', { bubbles: true, detail: { message } }));
      showSnackbar(message);
    });
  });
  $$('[data-am-popconfirm-cancel]').forEach((button) => {
    button.addEventListener('click', () => button.closest('.float, .float-panel')?.classList.remove('is-open'));
  });

  const closeContexts = () => $$('.context-menu.is-open').forEach((menu) => menu.classList.remove('is-open'));
  $$('[data-am-context]').forEach((area) => {
    area.addEventListener('contextmenu', (event) => {
      event.preventDefault();
      const menu = $(area.dataset.amContext);
      if (!menu) return;
      closeContexts();
      const x = Math.max(8, Math.min(event.clientX, window.innerWidth - menu.offsetWidth - 8));
      const y = Math.max(8, Math.min(event.clientY, window.innerHeight - menu.offsetHeight - 8));
      menu.style.setProperty('--x', `${x}px`);
      menu.style.setProperty('--y', `${y}px`);
      menu.classList.add('is-open');
    });
  });
  document.addEventListener('click', closeContexts);

  /* 8 · Select personalizado */
  $$('[data-am-select]').forEach((select) => {
    const trigger = $('[data-am-select-trigger]', select);
    const label = $('[data-am-select-label]', select);
    const input = $('[data-am-select-value]', select);
    const options = $$('[data-am-select-option]', select);
    options.forEach((option) => {
      option.addEventListener('click', () => {
        options.forEach((item) => item.setAttribute('aria-selected', String(item === option)));
        if (label) label.textContent = option.textContent.trim();
        if (input) {
          input.value = option.dataset.value || option.textContent.trim();
          input.dispatchEvent(new Event('change', { bubbles: true }));
        }
        select.classList.remove('is-open');
        trigger?.setAttribute('aria-expanded', 'false');
      });
    });
  });

  /* 9 · Combobox con búsqueda y teclado */
  $$('[data-am-combobox]').forEach((box) => {
    const input = $('[data-am-combobox-input]', box);
    const hidden = $('[data-am-combobox-value]', box);
    const empty = $('.combobox-empty', box);
    const options = $$('[data-am-combobox-option]', box);
    let visible = options.slice();
    let active = -1;

    const sync = () => {
      options.forEach((option) => option.classList.toggle('is-active', option === visible[active]));
      visible[active]?.scrollIntoView({ block: 'nearest' });
    };
    const open = () => {
      box.classList.add('is-open');
      input?.setAttribute('aria-expanded', 'true');
    };
    const close = () => {
      box.classList.remove('is-open');
      input?.setAttribute('aria-expanded', 'false');
    };
    const filter = () => {
      const query = (input?.value || '').trim().toLocaleLowerCase('es');
      visible = options.filter((option) => option.textContent.toLocaleLowerCase('es').includes(query));
      options.forEach((option) => { option.hidden = !visible.includes(option); });
      if (empty) empty.hidden = visible.length > 0;
      active = visible.length ? 0 : -1;
      open();
      sync();
    };
    const choose = (option) => {
      if (!option) return;
      if (input) input.value = option.textContent.trim();
      if (hidden) {
        hidden.value = option.dataset.value || option.textContent.trim();
        hidden.dispatchEvent(new Event('change', { bubbles: true }));
      }
      close();
    };

    input?.addEventListener('focus', open);
    input?.addEventListener('input', filter);
    input?.addEventListener('keydown', (event) => {
      if (!box.classList.contains('is-open') && event.key !== 'Escape') open();
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        open();
        active = visible.length ? Math.min(active + 1, visible.length - 1) : -1;
        sync();
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        active = visible.length ? Math.max(active - 1, 0) : -1;
        sync();
      } else if (event.key === 'Enter') {
        event.preventDefault();
        choose(visible[active]);
      } else if (event.key === 'Escape') {
        close();
      }
    });
    options.forEach((option) => option.addEventListener('click', () => choose(option)));
    document.addEventListener('click', (event) => { if (!box.contains(event.target)) close(); });
  });

  /* 12 · Carrusel */
  $$('[data-am-carousel]').forEach((carousel) => {
    const track = $('[data-am-carousel-track]', carousel);
    if (!track) return;
    const items = $$('.carousel-item', track);
    const dots = $$('[data-am-carousel-dot]', carousel);
    const current = () => {
      let best = 0;
      let distance = Infinity;
      items.forEach((item, index) => {
        const itemLeft = item.getBoundingClientRect().left - track.getBoundingClientRect().left + track.scrollLeft;
        const diff = Math.abs(itemLeft - track.scrollLeft);
        if (diff < distance) { distance = diff; best = index; }
      });
      return best;
    };
    const sync = () => dots.forEach((dot, index) => dot.setAttribute('aria-current', String(index === current())));
    const go = (index) => {
      const item = items[Math.max(0, Math.min(index, items.length - 1))];
      if (!item) return;
      const left = item.getBoundingClientRect().left - track.getBoundingClientRect().left + track.scrollLeft;
      track.scrollTo({ left, behavior: 'smooth' });
    };
    $$('[data-am-carousel-prev]', carousel).forEach((button) => button.addEventListener('click', () => go(current() - 1)));
    $$('[data-am-carousel-next]', carousel).forEach((button) => button.addEventListener('click', () => go(current() + 1)));
    dots.forEach((dot, index) => dot.addEventListener('click', () => go(index)));
    track.addEventListener('scroll', sync, { passive: true });
    sync();
  });

  /* 13 · Acordeón de apertura única */
  $$('[data-am-accordion]').forEach((group) => {
    const items = $$('details', group);
    items.forEach((item) => {
      item.addEventListener('toggle', () => {
        if (!item.open) return;
        items.forEach((other) => { if (other !== item) other.open = false; });
      });
    });
  });

  /* 14 · Lista con contador */
  $$('[data-am-checklist]').forEach((list) => {
    const checks = $$('input[type="checkbox"]', list);
    const output = $('[data-am-check-count]', list);
    const sync = () => {
      if (output) output.textContent = `${checks.filter((check) => check.checked).length}/${checks.length} seleccionados`;
    };
    checks.forEach((check) => check.addEventListener('change', sync));
    sync();
  });

  /* 15 · Lista ordenable */
  $$('[data-am-sortable]').forEach((list) => {
    let dragged = null;
    const items = () => $$('.sortable-item', list);
    items().forEach((item) => {
      item.draggable = true;
      item.addEventListener('dragstart', (event) => {
        dragged = item;
        item.classList.add('is-dragging');
        if (event.dataTransfer) {
          event.dataTransfer.effectAllowed = 'move';
          event.dataTransfer.setData('text/plain', item.textContent.trim());
        }
      });
      item.addEventListener('dragover', (event) => {
        if (!dragged || dragged === item) return;
        event.preventDefault();
        items().forEach((other) => other.classList.remove('is-over'));
        item.classList.add('is-over');
        const rect = item.getBoundingClientRect();
        const after = event.clientY > rect.top + rect.height / 2;
        list.insertBefore(dragged, after ? item.nextSibling : item);
      });
      item.addEventListener('drop', (event) => event.preventDefault());
      item.addEventListener('dragend', () => {
        item.classList.remove('is-dragging');
        items().forEach((other) => other.classList.remove('is-over'));
        dragged = null;
        list.dispatchEvent(new CustomEvent('amui:sort', { bubbles: true }));
      });
    });
  });

  /* 16 · Paleta de comandos */
  const closeCommands = () => $$('[data-am-command].is-open').forEach((overlay) => overlay.classList.remove('is-open'));

  $$('[data-am-command-open]').forEach((button) => {
    button.addEventListener('click', () => {
      const overlay = $(button.dataset.amCommandOpen);
      if (!overlay) return;
      overlay.classList.add('is-open');
      overlay.dispatchEvent(new CustomEvent('amui:command-open'));
    });
  });

  $$('[data-am-command]').forEach((overlay) => {
    const input = $('[data-am-command-input]', overlay);
    const empty = $('.command-empty', overlay);
    const items = $$('[data-am-command-item]', overlay);
    let visible = items.slice();
    let active = 0;

    const sync = () => {
      items.forEach((item) => item.classList.toggle('is-active', item === visible[active]));
      visible[active]?.scrollIntoView({ block: 'nearest' });
    };
    const filter = () => {
      const query = (input?.value || '').trim().toLocaleLowerCase('es');
      visible = items.filter((item) => item.textContent.toLocaleLowerCase('es').includes(query));
      items.forEach((item) => { item.hidden = !visible.includes(item); });
      if (empty) empty.hidden = visible.length > 0;
      active = 0;
      sync();
    };
    const choose = (item) => {
      if (!item) return;
      const label = item.textContent.replace(/\s+/g, ' ').trim();
      closeCommands();
      item.dispatchEvent(new CustomEvent('amui:command-select', { bubbles: true, detail: { label } }));
      showSnackbar(`Abrir: ${label}`);
    };

    overlay.addEventListener('amui:command-open', () => {
      if (input) input.value = '';
      filter();
      input?.focus();
    });
    input?.addEventListener('input', filter);
    input?.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        active = visible.length ? Math.min(active + 1, visible.length - 1) : 0;
        sync();
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        active = visible.length ? Math.max(active - 1, 0) : 0;
        sync();
      } else if (event.key === 'Enter') {
        event.preventDefault();
        choose(visible[active]);
      }
    });
    items.forEach((item) => item.addEventListener('click', () => choose(item)));
    overlay.addEventListener('click', (event) => { if (event.target === overlay) closeCommands(); });
  });

  /* 17 · Snackbar */
  const showSnackbar = (message) => {
    let stack = $('[data-am-snackbar-stack]');
    if (!stack) {
      stack = document.createElement('div');
      stack.dataset.amSnackbarStack = '';
      document.body.append(stack);
    }
    const snack = document.createElement('div');
    snack.className = 'snackbar';
    snack.setAttribute('role', 'status');
    const text = document.createElement('span');
    text.textContent = message;
    const close = document.createElement('button');
    close.className = 'btn-close';
    close.type = 'button';
    close.setAttribute('aria-label', 'Cerrar aviso');
    close.dataset.amDismissSnack = '';
    const progress = document.createElement('span');
    progress.className = 'snackbar-progress';
    snack.append(text, close, progress);
    stack.append(snack);

    const reindex = () => Array.from(stack.children).forEach((item, index) => item.style.setProperty('--i', String(index)));
    const remove = () => {
      if (!snack.parentNode) return;
      snack.remove();
      reindex();
    };
    reindex();
    close.addEventListener('click', remove);
    setTimeout(remove, 5000);
    return snack;
  };
  $$('[data-am-snackbar]').forEach((button) => {
    button.addEventListener('click', () => showSnackbar(button.dataset.amSnackbar || 'Listo'));
  });

  /* 18 · Interruptor */
  $$('[data-am-switch]').forEach((control) => {
    const input = $('input[type="checkbox"]', control);
    const output = $('[data-am-switch-output]', control);
    if (!input) return;
    const sync = () => {
      if (output) output.textContent = input.checked ? (input.dataset.onText || 'Activado') : (input.dataset.offText || 'Desactivado');
    };
    input.addEventListener('change', sync);
    sync();
  });

  /* 19 · Deslizador */
  $$('[data-am-slider]').forEach((input) => {
    const scope = input.closest('[data-am-slider-wrap]') || input.parentElement;
    const output = $('[data-am-slider-output]', scope);
    const sync = () => {
      const min = Number(input.min || 0);
      const max = Number(input.max || 100);
      const value = Number(input.value);
      const pct = ((value - min) / (max - min || 1)) * 100;
      input.style.setProperty('--value', `${pct}%`);
      if (output) output.textContent = `${value}${input.dataset.suffix || ''}`;
    };
    input.addEventListener('input', sync);
    sync();
  });

  /* 20 · Contador paso a paso */
  $$('[data-am-stepper]').forEach((stepper) => {
    const input = $('input', stepper);
    if (!input) return;
    const min = input.min === '' ? -Infinity : Number(input.min);
    const max = input.max === '' ? Infinity : Number(input.max);
    const step = Number(input.step || 1);
    $$('[data-am-stepper-step]', stepper).forEach((button) => {
      button.addEventListener('click', () => {
        const delta = Number(button.dataset.amStepperStep || 0) * step;
        const next = Math.min(max, Math.max(min, Number(input.value || 0) + delta));
        input.value = String(next);
        input.dispatchEvent(new Event('change', { bubbles: true }));
      });
    });
  });

  /* 21 · Valoración */
  $$('[data-am-rating]').forEach((rating) => {
    const inputs = $$('input[type="radio"]', rating);
    const labels = $$('label', rating);
    const output = $('[data-am-rating-output]', rating);
    const sync = () => {
      const checked = inputs.find((item) => item.checked);
      const value = Number(checked?.value || 0);
      labels.forEach((label, index) => label.classList.toggle('is-on', index < value));
      if (output) output.textContent = value ? `${value} / ${inputs.length}` : 'Sin valorar';
    };
    inputs.forEach((item) => item.addEventListener('change', sync));
    sync();
  });

  /* 22 · Zona de subida */
  const formatBytes = (bytes) => {
    if (!bytes) return '0 B';
    const units = ['B', 'KB', 'MB', 'GB'];
    const index = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
    return `${(bytes / 1024 ** index).toFixed(index ? 1 : 0)} ${units[index]}`;
  };

  $$('[data-am-dropzone]').forEach((zone) => {
    const input = $('[data-am-dropzone-input]', zone);
    const list = $('[data-am-dropzone-list]', zone);
    const render = (files) => {
      if (!list) return;
      list.innerHTML = '';
      Array.from(files).forEach((file) => {
        const item = document.createElement('div');
        item.className = 'file-item';
        item.textContent = `${file.name} · ${formatBytes(file.size)}`;
        list.append(item);
      });
    };
    zone.addEventListener('click', (event) => {
      if (event.target.closest('button, input')) return;
      input?.click();
    });
    ['dragenter', 'dragover'].forEach((type) => zone.addEventListener(type, (event) => {
      event.preventDefault();
      zone.classList.add('is-over');
    }));
    ['dragleave', 'drop'].forEach((type) => zone.addEventListener(type, (event) => {
      event.preventDefault();
      zone.classList.remove('is-over');
    }));
    zone.addEventListener('drop', (event) => {
      const files = event.dataTransfer?.files;
      if (files?.length) render(files);
    });
    input?.addEventListener('change', () => { if (input.files) render(input.files); });
  });

  /* 24 · Cuenta atrás */
  $$('[data-am-countdown]').forEach((box) => {
    const target = new Date(box.dataset.amCountdown).getTime();
    if (Number.isNaN(target)) return;
    const parts = {};
    $$('[data-am-countdown-part]', box).forEach((part) => { parts[part.dataset.amCountdownPart] = part; });
    let timer;
    const tick = () => {
      let remaining = Math.max(0, target - Date.now());
      const days = Math.floor(remaining / 86400000); remaining %= 86400000;
      const hours = Math.floor(remaining / 3600000); remaining %= 3600000;
      const minutes = Math.floor(remaining / 60000);
      const seconds = Math.floor((remaining % 60000) / 1000);
      const values = {
        days: String(days),
        hours: String(hours).padStart(2, '0'),
        minutes: String(minutes).padStart(2, '0'),
        seconds: String(seconds).padStart(2, '0')
      };
      Object.entries(parts).forEach(([key, element]) => { if (element) element.textContent = values[key] ?? '00'; });
      if (remaining === 0 && timer) clearInterval(timer);
    };
    tick();
    timer = setInterval(tick, 1000);
  });

  /* =======================================================
     PACK FINAL · 10 elementos restantes
     ======================================================= */

  /* 28 · Chips: borrar y añadir con Enter */
  document.addEventListener('click', (event) => {
    const button = event.target.closest('[data-am-chip-remove]');
    if (button) button.closest('.chip')?.remove();
  });
  $$('[data-am-chip-add]').forEach((input) => {
    input.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter') return;
      event.preventDefault();
      const value = input.value.trim();
      if (!value) return;
      const set = $(input.dataset.amChipAdd);
      if (!set) return;
      const chip = document.createElement('span');
      chip.className = 'chip is-accent';
      chip.textContent = value;
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.dataset.amChipRemove = '';
      remove.setAttribute('aria-label', `Quitar ${value}`);
      remove.textContent = '×';
      chip.append(remove);
      set.append(chip);
      input.value = '';
    });
  });

  /* 30 · Árbol de archivos */
  $$('[data-am-tree-toggle]').forEach((button) => {
    button.addEventListener('click', () => {
      const node = button.closest('.tree-node');
      if (!node) return;
      const open = node.classList.toggle('is-open');
      button.setAttribute('aria-expanded', String(open));
    });
  });

  /* 31 · Banner cerrable */
  $$('[data-am-banner-close]').forEach((button) => {
    button.addEventListener('click', () => button.closest('.status-banner')?.remove());
  });

  /* 32 · Navegación inferior */
  $$('[data-am-bottom-nav]').forEach((nav) => {
    const items = $$('a, button', nav);
    items.forEach((item) => {
      item.addEventListener('click', () => {
        items.forEach((other) => other.removeAttribute('aria-current'));
        item.setAttribute('aria-current', 'page');
      });
    });
  });

  /* 33 · Botón flotante con acciones */
  $$('[data-am-fab]').forEach((button) => {
    button.addEventListener('click', (event) => {
      event.stopPropagation();
      const wrap = button.closest('.fab-wrap');
      if (!wrap) return;
      const open = wrap.classList.toggle('is-open');
      button.setAttribute('aria-expanded', String(open));
    });
  });
  document.addEventListener('click', () => {
    $$('.fab-wrap.is-open').forEach((wrap) => {
      wrap.classList.remove('is-open');
      $('[data-am-fab]', wrap)?.setAttribute('aria-expanded', 'false');
    });
  });
  $$('.fab-menu').forEach((menu) => {
    menu.addEventListener('click', (event) => {
      const action = event.target.closest('button');
      if (action) showSnackbar(action.textContent.trim());
    });
  });

  /* 34 · Tabla de datos con filtro y orden */
  $$('[data-am-table]').forEach((wrapper) => {
    const body = $('tbody', wrapper);
    if (!body) return;
    const rows = $$('tr', body);
    const search = $('[data-am-table-search]', wrapper);
    const count = $('[data-am-table-count]', wrapper);
    const sync = () => {
      if (count) count.textContent = `${rows.filter((row) => !row.hidden).length}/${rows.length} filas`;
    };
    search?.addEventListener('input', () => {
      const query = search.value.trim().toLocaleLowerCase('es');
      rows.forEach((row) => { row.hidden = !row.textContent.toLocaleLowerCase('es').includes(query); });
      sync();
    });
    $$('[data-am-table-sort]', wrapper).forEach((button) => {
      button.addEventListener('click', () => {
        const index = Number(button.dataset.amTableSort || 0);
        const asc = button.dataset.direction !== 'asc';
        $$('[data-am-table-sort]', wrapper).forEach((other) => { delete other.dataset.direction; });
        button.dataset.direction = asc ? 'asc' : 'desc';
        const sorted = rows.slice().sort((left, right) => {
          const a = (left.cells[index]?.dataset.value ?? left.cells[index]?.textContent ?? '').trim();
          const b = (right.cells[index]?.dataset.value ?? right.cells[index]?.textContent ?? '').trim();
          const an = Number(a);
          const bn = Number(b);
          const result = (!Number.isNaN(an) && !Number.isNaN(bn))
            ? an - bn
            : a.localeCompare(b, 'es', { numeric: true });
          return asc ? result : -result;
        });
        sorted.forEach((row) => body.append(row));
      });
    });
    sync();
  });

  /* 35 · Fecha legible */
  $$('[data-am-date]').forEach((input) => {
    const scope = input.closest('[data-am-date-wrap]') || input.parentElement;
    const output = $('[data-am-date-output]', scope);
    const sync = () => {
      if (!output) return;
      if (!input.value) {
        output.textContent = 'Elige una fecha';
        return;
      }
      const date = new Date(`${input.value}T12:00:00`);
      output.textContent = date.toLocaleDateString('es-ES', {
        weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
      });
    };
    input.addEventListener('change', sync);
    sync();
  });

  /* ---------- Cierre global con Escape ---------- */
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    closeDrawer();
    closeFloats();
    closeContexts();
    closeCommands();
    $$('.fab-wrap.is-open').forEach((wrap) => {
      wrap.classList.remove('is-open');
      $('[data-am-fab]', wrap)?.setAttribute('aria-expanded', 'false');
    });
  });
})();
