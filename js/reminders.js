// js/reminders.js
import { auth } from './auth.js';
import { data } from './dashboard.js';
import { toast } from './utils/toast.js';
import { t, applyTranslations, getLang } from './i18n.js';
import { formatDateTime } from './utils/date.js';

export function initRemindersPage() {
  applyTranslations();
  if (!auth.getCurrentUser()) {
    location.href = 'login.html';
    return;
  }
  document.querySelector('[data-lang-switcher]').value = getLang();

  const esc = s => String(s || '').replace(/[&<>"]/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'
  }[c]));

  const listEl = document.getElementById('reminders-list');
  const modal = document.getElementById('reminder-modal');

  function render() {
    const list = data.getReminders().sort((a, b) =>
      a.datetime > b.datetime ? 1 : -1
    );
    if (!list.length) {
      listEl.innerHTML = `
        <div class="empty-state">
          <span class="emoji">🔔</span>
          <h3>${t('no_data')}</h3>
          <p>${t('empty_reminders')}</p>
        </div>`;
      return;
    }
    listEl.innerHTML = list.map(r => `
      <div class="task-item ${r.done ? 'done' : ''}" data-id="${r.id}">
        <div class="task-checkbox ${r.done ? 'checked' : ''}" data-toggle>
          ${r.done ? '✓' : ''}
        </div>
        <div class="task-body">
          <div class="task-title">${esc(r.title)}</div>
          <div class="task-meta">
            <span class="badge">🕐 ${formatDateTime(r.datetime, getLang())}</span>
          </div>
        </div>
        <div class="task-actions">
          <button class="btn btn-icon btn-ghost btn-sm" data-delete>🗑️</button>
        </div>
      </div>
    `).join('');
  }

  document.getElementById('add-btn').onclick = () => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    d.setHours(9, 0, 0, 0);
    document.getElementById('rem-datetime').value = d.toISOString().slice(0, 16);
    modal.classList.add('open');
  };

  document.querySelectorAll('[data-close-modal]').forEach(b =>
    b.onclick = () => modal.classList.remove('open')
  );
  modal.onclick = e => { if (e.target === modal) modal.classList.remove('open'); };

  document.getElementById('save-rem').onclick = () => {
    const title = document.getElementById('rem-title').value.trim();
    const dt = document.getElementById('rem-datetime').value;
    if (!title || !dt) return toast("Barcha maydonlarni to'ldiring", 'warning');
    data.addReminder({ title, datetime: dt });
    document.getElementById('reminder-form').reset();
    modal.classList.remove('open');
    toast(t('created'), 'success');
    render();
  };

  listEl.onclick = e => {
    const item = e.target.closest('[data-id]');
    if (!item) return;
    const id = item.dataset.id;
    if (e.target.closest('[data-toggle]')) {
      data.toggleReminder(id);
      render();
    } else if (e.target.closest('[data-delete]')) {
      if (confirm(t('confirm_delete'))) {
        data.deleteReminder(id);
        toast(t('deleted'), 'info');
        render();
      }
    }
  };

  render();
}