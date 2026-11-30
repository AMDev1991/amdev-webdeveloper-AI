/* AMUI · tienda estática de packs Pro y catálogo de plantillas.
   Sin dependencias. Sustituye STORE_EMAIL y PAYMENT_LINKS por tus datos reales.
*/
(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  const STORE_EMAIL = 'amdevfrontend@gmail.com';
  /* Vías elegidas: remesa y USDT. Las instrucciones están en PAGOS.md. */
  const PAYMENT_LINKS = {
    starter: 'PAGOS.md#remesa',
    studio: 'PAGOS.md#usdt',
    enterprise: 'PAGOS.md#remesa'
  };

  const PACKS = {
    starter: { name: 'Starter Pro', price: 3, count: 10 },
    studio: { name: 'Studio Pro', price: 10, count: 29 },
    enterprise: { name: 'Enterprise Pro', price: 25, count: 60 }
  };

  const CART_KEY = 'amui-cart';
  const readCart = () => {
    try {
      const value = JSON.parse(localStorage.getItem(CART_KEY) || '[]');
      return Array.isArray(value) ? value.filter((item) => PACKS[item.id]) : [];
    } catch (_) {
      return [];
    }
  };
  let cart = readCart();
  const saveCart = () => localStorage.setItem(CART_KEY, JSON.stringify(cart));

  const notify = (message) => {
    let stack = $('[data-am-toast-stack]');
    if (!stack) {
      stack = document.createElement('div');
      stack.className = 'toast-stack';
      stack.dataset.amToastStack = '';
      document.body.append(stack);
    }
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.setAttribute('role', 'status');
    toast.textContent = message;
    stack.append(toast);
    setTimeout(() => toast.remove(), 3200);
  };

  const copyText = async (text) => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (_) { /* usa el método alternativo */ }
    const area = document.createElement('textarea');
    area.value = text;
    area.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
    document.body.append(area);
    area.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (_) { /* sin soporte */ }
    area.remove();
    return ok;
  };

  /* Anuncios */
  $$('[data-am-promo-close]').forEach((button) => {
    button.addEventListener('click', () => { button.closest('.promo-ticker, .promo-chip')?.remove(); });
  });

  /* Carrito */
  const renderCart = () => {
    const items = $('[data-am-cart-items]');
    const total = $('[data-am-cart-total]');
    const count = $('[data-am-cart-count]');
    const quantity = cart.reduce((sum, item) => sum + item.qty, 0);
    const amount = cart.reduce((sum, item) => sum + PACKS[item.id].price * item.qty, 0);

    if (count) count.textContent = String(quantity);
    if (total) total.textContent = `USD ${amount.toFixed(2)}`;
    if (items) {
      items.innerHTML = '';
      if (!cart.length) {
        const empty = document.createElement('div');
        empty.className = 'cart-empty';
        empty.textContent = 'Tu carrito está vacío. Elige un pack para empezar.';
        items.append(empty);
      } else {
        cart.forEach((item) => {
          const pack = PACKS[item.id];
          const line = document.createElement('div');
          line.className = 'cart-line';
          const label = document.createElement('span');
          label.textContent = `${item.qty}× ${pack.name} · ${pack.count} elementos`;
          const price = document.createElement('strong');
          price.textContent = `USD ${(pack.price * item.qty).toFixed(2)}`;
          line.append(label, price);
          items.append(line);
        });
      }
    }
  };

  const addToCart = (id) => {
    const existing = cart.find((item) => item.id === id);
    if (existing) existing.qty += 1;
    else cart.push({ id, qty: 1 });
    saveCart();
    renderCart();
    notify(`${PACKS[id].name} añadido al carrito`);
    const dialog = $('#cart-dialog');
    if (dialog?.showModal && !dialog.open) dialog.showModal();
  };

  $$('[data-am-buy]').forEach((button) => {
    button.addEventListener('click', () => addToCart(button.dataset.amBuy));
  });
  $$('[data-am-clear-cart]').forEach((button) => {
    button.addEventListener('click', () => { cart = []; saveCart(); renderCart(); });
  });
  renderCart();

  /* Checkout: genera un pedido listo para enviar o copiar */
  const buildOrder = (email = '') => {
    const orderId = `AMUI-${Date.now().toString(36).toUpperCase()}`;
    const lines = cart.map((item) => {
      const pack = PACKS[item.id];
      return `- ${item.qty}× ${pack.name} (${pack.count} elementos Pro) — USD ${(pack.price * item.qty).toFixed(2)}`;
    });
    const total = cart.reduce((sum, item) => sum + PACKS[item.id].price * item.qty, 0);
    return {
      orderId,
      total,
      email,
      text: [
        `Pedido ${orderId}`,
        '',
        ...lines,
        '',
        ...(email ? [`Correo del comprador: ${email}`, ''] : []),
        `Total: USD ${total.toFixed(2)}`,
        'Licencia: uso comercial en proyectos propios y de clientes.',
        'Entrega: ZIP del pack, licencia personalizada y factura por email.'
      ].join('\n')
    };
  };

  $$('[data-am-checkout]').forEach((button) => {
    button.addEventListener('click', async () => {
      if (!cart.length) { notify('Añade un pack antes de continuar'); return; }
      const emailInput = $('[data-am-checkout-email]');
      const email = emailInput?.value.trim() || '';
      if (emailInput && email && !emailInput.checkValidity()) {
        notify('Revisa el correo del comprador');
        emailInput.focus();
        return;
      }
      const order = buildOrder(email);
      const summary = $('[data-am-checkout-summary]');
      if (summary) summary.textContent = order.text;
      const mail = $('[data-am-checkout-mail]');
      if (mail) {
        mail.href = `mailto:${STORE_EMAIL}?subject=${encodeURIComponent(`Pedido ${order.orderId}`)}&body=${encodeURIComponent(order.text)}`;
      }
      const ok = await copyText(order.text);
      notify(ok ? 'Pedido copiado. Envíalo a amdevfrontend@gmail.com.' : 'Pedido listo en el resumen');
    });
  });

  $$('[data-am-pay]').forEach((button) => {
    button.addEventListener('click', () => {
      const link = PAYMENT_LINKS[button.dataset.amPay];
      if (!link || link.startsWith('REEMPLAZA')) {
        notify('Falta elegir la vía de cobro y pegar el enlace en amui-store.js');
        return;
      }
      const url = /^https?:\/\//i.test(link) ? link : `PAGOS.md#${link.replace(/^PAGOS\.md#?/i, '')}`;
      window.open(url, '_blank', 'noopener');
    });
  });

  /* Catálogo de plantillas */
  $$('[data-am-template-filter]').forEach((button) => {
    button.addEventListener('click', () => {
      const filter = button.dataset.amTemplateFilter;
      $$('[data-am-template-filter]').forEach((other) => other.setAttribute('aria-pressed', String(other === button)));
      $$('.template-card').forEach((card) => {
        card.hidden = !(filter === 'all' || card.dataset.type === filter);
      });
    });
  });

  /* Vista previa de plantillas */
  $$('[data-am-template-preview]').forEach((button) => {
    button.addEventListener('click', () => {
      const dialog = $('#template-dialog');
      const frame = $('[data-am-template-frame]');
      if (!dialog || !frame) return;
      frame.src = button.dataset.amTemplatePreview;
      const name = $('[data-am-template-name]');
      if (name) name.textContent = button.dataset.amTemplateName || 'Plantilla';
      if (dialog.showModal && !dialog.open) dialog.showModal();
    });
  });
  $$('[data-am-template-close]').forEach((button) => {
    button.addEventListener('click', () => {
      const dialog = $('#template-dialog');
      if (dialog?.open) dialog.close();
      const frame = $('[data-am-template-frame]');
      if (frame) frame.src = 'about:blank';
    });
  });
  $('#template-dialog')?.addEventListener('close', () => {
    const frame = $('[data-am-template-frame]');
    if (frame) frame.src = 'about:blank';
  });

  /* Enlaces rápidos de la tienda */
  $$('[data-am-store-link]').forEach((button) => {
    button.addEventListener('click', () => {
      const target = $(button.dataset.amStoreLink);
      target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
})();
