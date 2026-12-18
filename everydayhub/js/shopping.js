// js/shopping.js
import { auth } from './auth.js';
import { data } from './dashboard.js';
import { toast } from './utils/toast.js';
import { t, applyTranslations, getLang } from './i18n.js';

export function initShoppingPage() {
  applyTranslations();
  if (!auth.getCurrentUser()) {
    location.href = 'login.html';
    return;
  }
  document.querySelector('[data-lang-switcher]').value = getLang();

  const esc = s => String(s || '').replace(/[&<>"]/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'
  }[c]));

  const listEl = document.getElementById('shopping-list');
  const modal = document.getElementById('item-modal');

  const catNames = {
    food: 'Oziq-ovqat',
    clothes: 'Kiyim',
    tech: 'Texnika',
    home: "Uy-ro'zg'or",
    other: 'Boshqa'
  };

  function render() {
    const items = data.getShopping();
    const total = items.reduce((sum, x) => sum + (Number(x.price) * Number(x.quantity)), 0);
    const bought = items.filter(x => x.bought).length;

    document.getElementById('total-cost').textContent = total.toLocaleString() + " so'm";
    document.getElementById('bought-count').textContent = `${bought} / ${items.length}`;

    if (!items.length) {
      listEl.innerHTML = `
        <div class="empty-state">
          <span class="emoji">🛒</span>
          <h3>${t('no_data')}</h3>
          <p>${t('empty_shopping')}</p>
        </div>`;
      return;
    }

    listEl.innerHTML = items.map(x => `
      <div class="task-item ${x.bought ? 'done' : ''}" data-id="${x.id}">
        <div class="task-checkbox ${x.bought ? 'checked' : ''}" data-toggle>
          ${x.bought ? '✓' : ''}
        </div>
        <div class="task-body">
          <div class="task-title">${esc(x.name)}</div>
          <div class="task-meta">
            <span class="badge">${x.quantity} ta</span>
            ${x.price ? `<span class="badge">💰 ${Number(x.price).toLocaleString()} so'm</span>` : ''}
            <span class="badge">${catNames[x.category] || x.category}</span>
          </div>
        </div>
        <div class="task-actions">
          <button class="btn btn-icon btn-ghost btn-sm" data-delete>🗑️</button>
        </div>
      </div>
    `).join('');
  }

  document.getElementById('add-btn').onclick = () => modal.classList.add('open');
  document.querySelectorAll('[data-close-modal]').forEach(b =>
    b.onclick = () => modal.classList.remove('open')
  );
  modal.onclick = e => { if (e.target === modal) modal.classList.remove('open'); };

  document.getElementById('save-item').onclick = () => {
    const name = document.getElementById('item-name').value.trim();
    if (!name) return toast('Nom kiriting', 'warning');
    data.addItem({
      name,
      quantity: Number(document.getElementById('item-qty').value) || 1,
      price: Number(document.getElementById('item-price').value) || 0,
      category: document.getElementById('item-category').value
    });
    document.getElementById('item-form').reset();
    document.getElementById('item-qty').value = 1;
    document.getElementById('item-price').value = 0;
    modal.classList.remove('open');
    toast(t('created'), 'success');
    render();
  };

  listEl.onclick = e => {
    const item = e.target.closest('[data-id]');
    if (!item) return;
    const id = item.dataset.id;
    if (e.target.closest('[data-toggle]')) {
      data.toggleItem(id);
      render();
    } else if (e.target.closest('[data-delete]')) {
      if (confirm(t('confirm_delete'))) {
        data.deleteItem(id);
        toast(t('deleted'), 'info');
        render();
      }
    }
  };

  render();
}