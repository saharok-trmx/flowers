window.ShopStore = (function () {
  const KEY = 'list_kamen_acode_store_v2';
  const DEFAULTS = {
    catalogs: [
      { id: 'beginner', name: 'Для новичков', desc: 'Самые живучие сорта' },
      { id: 'pet-safe', name: 'Безопасно для котов', desc: 'Нетоксичные растения' },
      { id: 'shade', name: 'Для полутени', desc: 'Для рабочего стола и северных окон' },
      { id: 'gift', name: 'Подарки', desc: 'Готовые сеты в коробках' }
    ],
    products: [
      { id: 'echeveria', name: 'Эхеверия Элеганс', sub: 'Горшок 7 см', price: 490, img: 'echeveria.jpg', catalogId: 'beginner', light: 'Яркое солнце', water: 'Раз в 14 дн', desc: 'Плотная голубовато-зелёная розетка. Прощает редкий полив.' },
      { id: 'haworthia', name: 'Хавортия Полосатая', sub: 'Горшок 6 см', price: 420, img: 'haworthia.jpg', catalogId: 'shade', light: 'Полутень / стол', water: 'Раз в 16 дн', desc: 'Отлично живёт на рабочем столе. Безопасна для животных.' },
      { id: 'gift-trio', name: 'Подарочный бокс «Трио»', sub: '3 мини-суккулента + мох', price: 1890, img: 'giftbox.jpg', catalogId: 'gift', light: 'Рассеянный свет', water: 'Раз в 14 дн', desc: 'Готовый сет в крафт-коробке со мхом и открыткой.' },
      { id: 'crassula', name: 'Крассула Овата', sub: 'Горшок 9 см', price: 560, img: 'hero.jpg', catalogId: 'beginner', light: 'Свет / полутень', water: 'Раз в 14 дн', desc: 'Крепкое мини-деревце с глянцевыми сочными листьями.' }
    ],
    settings: { email: '', mailMode: 'formsubmit', passHash: '', isDefaultPass: true },
    orders: []
  };

  async function hashPass(str) {
    const salted = 'lk_salt_2026::' + str;
    try {
      if (window.crypto && window.crypto.subtle) {
        const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(salted));
        return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
      }
    } catch (e) {}
    let h = 2166136261;
    for (let i = 0; i < salted.length; i++) { h ^= salted.charCodeAt(i); h = Math.imul(h, 16777619); }
    return 'fb_' + (h >>> 0).toString(16);
  }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          catalogs: Array.isArray(parsed.catalogs) && parsed.catalogs.length ? parsed.catalogs : DEFAULTS.catalogs.slice(),
          products: Array.isArray(parsed.products) ? parsed.products : DEFAULTS.products.slice(),
          settings: { ...DEFAULTS.settings, ...(parsed.settings || {}) },
          orders: Array.isArray(parsed.orders) ? parsed.orders : []
        };
      }
    } catch (e) {}
    return JSON.parse(JSON.stringify(DEFAULTS));
  }

  function save(data) {
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {}
  }

  function reset() {
    const fresh = JSON.parse(JSON.stringify(DEFAULTS));
    save(fresh);
    return fresh;
  }

  return { load, save, reset, hashPass };
})();
