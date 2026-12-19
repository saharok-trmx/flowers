(function () {
  const CART_KEY = 'list_kamen_acode_cart_v2';
  let cart = [];
  try { cart = JSON.parse(localStorage.getItem(CART_KEY) || '[]'); } catch (e) {}

  function saveCart() {
    try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch (e) {}
  }

  window.showToast = function (msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(window._t);
    window._t = setTimeout(() => el.classList.remove('show'), 2500);
  };

  function renderCart() {
    const badge = document.getElementById('cartBadge');
    const list = document.getElementById('cartList');
    const totalEl = document.getElementById('cartTotal');
    const count = cart.reduce((s, i) => s + i.qty, 0);
    if (badge) badge.textContent = count;
    if (!list || !totalEl) return;

    if (!cart.length) {
      list.innerHTML = '<p style="color:#676B62;font-size:14px;">Корзина пуста — выбери растения в каталоге.</p>';
      totalEl.textContent = '0 ₽';
      return;
    }
    list.innerHTML = cart.map(i => `
      <div class="cart-row">
        <img src="${i.img}" alt="${i.name}">
        <div style="flex:1;min-width:0">
          <div style="font-weight:600;font-size:14px">${i.name}</div>
          <div style="font-size:12px;color:#4F6B55;font-weight:700">${i.price * i.qty} ₽</div>
        </div>
        <button class="btn btn-ghost" style="padding:4px 10px" data-delta="-1" data-id="${i.id}" type="button">−</button>
        <span style="font-size:13px;font-weight:600">${i.qty}</span>
        <button class="btn btn-ghost" style="padding:4px 10px" data-delta="1" data-id="${i.id}" type="button">+</button>
      </div>
    `).join('');
    const sum = cart.reduce((s, i) => s + i.price * i.qty, 0);
    totalEl.textContent = sum + ' ₽';
  }

  window.addProductToCart = function (id) {
    const data = window.ShopStore.load();
    const p = data.products.find(x => x.id === id);
    if (!p) return;
    const found = cart.find(x => x.id === id);
    if (found) found.qty += 1;
    else cart.push({ id: p.id, name: p.name, price: p.price, img: p.img, qty: 1 });
    saveCart();
    renderCart();
    const b = document.getElementById('cartBadge');
    if (b) { b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); }
    window.showToast('Добавлено: ' + p.name);
  };

  window.productCard = function (p, idx) {
    return `
      <article class="card" style="animation-delay:${Math.min((idx || 0) * 45, 250)}ms">
        <img src="${p.img}" alt="${p.name}">
        <div class="card-body">
          <div style="font-weight:700;font-size:16px">${p.name}</div>
          <div class="card-meta">${p.sub || ''} · ${p.light || ''}</div>
          <p style="font-size:13px;color:#40443C">${p.desc || ''}</p>
          <div class="card-footer">
            <span class="price">${p.price} ₽</span>
            <button class="btn btn-primary" style="padding:8px 14px" data-add="${p.id}" type="button">В корзину</button>
          </div>
        </div>
      </article>
    `;
  };

  async function sendOrder() {
    if (!cart.length) return;
    const data = window.ShopStore.load();
    const name = (document.getElementById('ordName')?.value || '').trim() || 'Покупатель';
    const contact = (document.getElementById('ordContact')?.value || '').trim() || 'Не указан';
    const comment = (document.getElementById('ordComment')?.value || '').trim();
    const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
    const summary = cart.map(i => `• ${i.name} × ${i.qty} = ${i.price * i.qty} ₽`).join('\n') + (comment ? `\nКомментарий: ${comment}` : '');

    const order = {
      id: String(Date.now()).slice(-5),
      date: new Date().toLocaleString('ru-RU'),
      name, contact, total, summary, status: 'Новый'
    };
    data.orders.unshift(order);
    window.ShopStore.save(data);

    const email = (data.settings.email || '').trim();
    const statusEl = document.getElementById('ordStatus');
    const mailto = `mailto:${email}?subject=${encodeURIComponent('Заявка #' + order.id + ' (' + total + ' ₽)')}&body=${encodeURIComponent('Имя: ' + name + '\nКонтакт: ' + contact + '\n\n' + summary + '\nИтого: ' + total + ' ₽')}`;

    if (statusEl) {
      statusEl.style.display = 'block';
      if (!email) {
        statusEl.textContent = `Заявка #${order.id} сохранена. Владелец ещё не указал почту.`;
      } else if (data.settings.mailMode === 'mailto') {
        statusEl.innerHTML = `Заявка #${order.id} готова: <a href="${mailto}" style="color:#4F6B55;font-weight:700;text-decoration:underline">Открыть почту</a>`;
      } else {
        statusEl.textContent = 'Отправляем заявку...';
        try {
          const r = await fetch('https://formsubmit.co/ajax/' + encodeURIComponent(email), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
            body: JSON.stringify({ _subject: 'Заявка #' + order.id, Имя: name, Контакт: contact, Заказ: summary, Итого: total + ' ₽' })
          });
          if (!r.ok) throw new Error('err');
          statusEl.textContent = `Заявка #${order.id} отправлена!`;
        } catch (e) {
          statusEl.innerHTML = `Заявка #${order.id} сохранена. Для отправки без сети: <a href="${mailto}" style="color:#4F6B55;font-weight:700;text-decoration:underline">открыть почту</a>`;
        }
      }
    }
    cart = [];
    saveCart();
    renderCart();
    window.showToast('Заявка #' + order.id + ' оформлена');
  }

  document.addEventListener('click', (e) => {
    const addBtn = e.target.closest('[data-add]');
    if (addBtn) { window.addProductToCart(addBtn.dataset.add); return; }
    const deltaBtn = e.target.closest('[data-delta]');
    if (deltaBtn) {
      const id = deltaBtn.dataset.id;
      const d = Number(deltaBtn.dataset.delta);
      const item = cart.find(x => x.id === id);
      if (!item) return;
      item.qty += d;
      if (item.qty <= 0) cart = cart.filter(x => x.id !== id);
      saveCart();
      renderCart();
    }
  });

  document.addEventListener('DOMContentLoaded', () => {
    const openBtn = document.getElementById('openCart');
    const closeBtn = document.getElementById('closeCart');
    const drawer = document.getElementById('cartDrawer');
    const orderBtn = document.getElementById('orderBtn');
    if (openBtn && drawer) openBtn.addEventListener('click', () => drawer.classList.add('open'));
    if (closeBtn && drawer) closeBtn.addEventListener('click', () => drawer.classList.remove('open'));
    if (orderBtn) orderBtn.addEventListener('click', sendOrder);

    // 5-tap secret shortcut on logo to open admin.html
    const brand = document.querySelector('.brand');
    let taps = 0, tapTimer = null;
    if (brand) {
      brand.addEventListener('click', (ev) => {
        taps += 1;
        clearTimeout(tapTimer);
        if (taps >= 5) {
          ev.preventDefault();
          taps = 0;
          window.location.href = 'admin.html';
        } else {
          tapTimer = setTimeout(() => { taps = 0; }, 1200);
        }
      });
    }
    renderCart();
  });
})();
