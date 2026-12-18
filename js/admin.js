// js/admin.js
import { storage } from '../utils/storage.js';
import { toast } from '../utils/toast.js';
import { applyTranslations } from '../i18n.js';

export function initAdminIndex() {
  applyTranslations();
  const users = storage.get('users', {});
  const userList = Object.values(users);

  document.getElementById('total-users').textContent = userList.length;

  const today = new Date().toDateString();
  document.getElementById('new-users').textContent = userList.filter(u =>
    new Date(u.createdAt).toDateString() === today
  ).length;

  document.getElementById('total-tasks').textContent = storage.get('tasks', []).length;
  document.getElementById('total-notes').textContent = storage.get('notes', []).length;
}

export function initAdminUsers() {
  applyTranslations();
  const esc = s => String(s || '').replace(/[&<>"]/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'
  }[c]));

  const tbody = document.getElementById('users-tbody');

  function render(q = '') {
    const users = Object.values(storage.get('users', {}));
    const filtered = q
      ? users.filter(u =>
          u.name.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q))
      : users;

    if (!filtered.length) {
      tbody.innerHTML = `<tr><td colspan="5" class="text-center text-muted" style="padding:40px">
        Foydalanuvchilar topilmadi
      </td></tr>`;
      return;
    }

    tbody.innerHTML = filtered.map(u => `
      <tr>
        <td><strong>${esc(u.name)}</strong></td>
        <td>${esc(u.email)}</td>
        <td><span class="badge ${u.role === 'admin' ? 'high' : ''}">${esc(u.role || 'user')}</span></td>
        <td>${new Date(u.createdAt).toLocaleDateString()}</td>
        <td>
          <button class="btn btn-icon btn-ghost btn-sm" data-block="${esc(u.email)}" title="Bloklash">🚫</button>
        </td>
      </tr>
    `).join('');
  }

  document.getElementById('search').addEventListener('input', e =>
    render(e.target.value.toLowerCase().trim())
  );

  tbody.onclick = e => {
    const btn = e.target.closest('[data-block]');
    if (!btn) return;
    if (confirm('Foydalanuvchini bloklaysizmi?')) {
      toast('Bloklash demo rejimda mavjud emas', 'info');
    }
  };

  render();
}

export function initAdminSettings() {
  applyTranslations();
  document.getElementById('sb-url').value = localStorage.getItem('eh_supabase_url') || '';
  document.getElementById('sb-key').value = localStorage.getItem('eh_supabase_key') || '';

  document.getElementById('save-cfg').onclick = () => {
    localStorage.setItem('eh_supabase_url', document.getElementById('sb-url').value.trim());
    localStorage.setItem('eh_supabase_key', document.getElementById('sb-key').value.trim());
    toast('Saqlandi! Sahifani yangilang.', 'success');
  };
}