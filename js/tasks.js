// js/tasks.js
import { auth } from './auth.js';
import { data } from './dashboard.js';
import { toast } from './utils/toast.js';
import { t, applyTranslations, getLang } from './i18n.js';
import { formatDate, isOverdue } from './utils/date.js';

export function initTasksPage() {
  applyTranslations();
  if (!auth.getCurrentUser()) {
    location.href = 'login.html';
    return;
  }
  document.querySelector('[data-lang-switcher]').value = getLang();

  const esc = s => String(s || '').replace(/[&<>"]/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'
  }[c]));

  const listEl = document.getElementById('tasks-list');
  const modal = document.getElementById('task-modal');
  const form = document.getElementById('task-form');
  let editingId = null;

  function render() {
    let tasks = data.getTasks();
    const q = document.getElementById('search').value.toLowerCase().trim();
    const fs = document.getElementById('filter-status').value;
    const fc = document.getElementById('filter-category').value;
    const sort = document.getElementById('sort').value;

    if (q) tasks = tasks.filter(x =>
      x.title.toLowerCase().includes(q) ||
      (x.description || '').toLowerCase().includes(q)
    );
    if (fs !== 'all') tasks = tasks.filter(x => x.status === fs);
    if (fc !== 'all') tasks = tasks.filter(x => x.category === fc);

    if (sort === 'priority') {
      const p = { high: 0, medium: 1, low: 2 };
      tasks.sort((a, b) => (p[a.priority] || 1) - (p[b.priority] || 1));
    } else if (sort === 'due') {
      tasks.sort((a, b) => (a.dueDate || '9999') > (b.dueDate || '9999') ? 1 : -1);
    }

    if (!tasks.length) {
      listEl.innerHTML = `
        <div class="empty-state">
          <span class="emoji">📋</span>
          <h3>${t('no_data')}</h3>
          <p>${t('empty_tasks')}</p>
        </div>`;
      return;
    }

    listEl.innerHTML = tasks.map(x => `
      <div class="task-item ${x.status === 'done' ? 'done' : ''}" data-id="${x.id}">
        <div class="task-checkbox ${x.status === 'done' ? 'checked' : ''}" data-toggle>
          ${x.status === 'done' ? '✓' : ''}
        </div>
        <div class="task-body">
          <div class="task-title">${esc(x.title)}</div>
          ${x.description ? `<div class="task-desc">${esc(x.description)}</div>` : ''}
          <div class="task-meta">
            <span class="badge ${x.priority}">${t(x.priority)}</span>
            <span class="badge">${t(x.category)}</span>
            ${x.dueDate ? `<span class="badge ${isOverdue(x.dueDate) && x.status !== 'done' ? 'overdue' : ''}">
              📅 ${formatDate(x.dueDate, getLang())}
            </span>` : ''}
          </div>
        </div>
        <div class="task-actions">
          <button class="btn btn-icon btn-ghost btn-sm" data-edit title="Edit">✏️</button>
          <button class="btn btn-icon btn-ghost btn-sm" data-delete title="Delete">🗑️</button>
        </div>
      </div>
    `).join('');
  }

  function openModal(task = null) {
    editingId = task?.id || null;
    document.getElementById('modal-title').textContent = task ? 'Tahrirlash' : 'Yangi vazifa';
    document.getElementById('task-title').value = task?.title || '';
    document.getElementById('task-desc').value = task?.description || '';
    document.getElementById('task-category').value = task?.category || 'personal';
    document.getElementById('task-priority').value = task?.priority || 'medium';
    document.getElementById('task-due').value = task?.dueDate || '';
    modal.classList.add('open');
  }

  document.getElementById('add-btn').onclick = () => openModal();

  document.querySelectorAll('[data-close-modal]').forEach(b =>
    b.onclick = () => modal.classList.remove('open')
  );
  modal.onclick = e => { if (e.target === modal) modal.classList.remove('open'); };

  document.getElementById('save-task').onclick = () => {
    const payload = {
      title: document.getElementById('task-title').value.trim(),
      description: document.getElementById('task-desc').value.trim(),
      category: document.getElementById('task-category').value,
      priority: document.getElementById('task-priority').value,
      dueDate: document.getElementById('task-due').value
    };
    if (!payload.title) return toast('Sarlavha kiriting', 'warning');

    if (editingId) {
      data.updateTask(editingId, payload);
      toast(t('updated'), 'success');
    } else {
      data.addTask(payload);
      toast(t('created'), 'success');
    }
    modal.classList.remove('open');
    render();
  };

  listEl.onclick = e => {
    const item = e.target.closest('[data-id]');
    if (!item) return;
    const id = item.dataset.id;

    if (e.target.closest('[data-toggle]')) {
      data.toggleTask(id);
      render();
    } else if (e.target.closest('[data-edit]')) {
      const task = data.getTasks().find(x => x.id === id);
      openModal(task);
    } else if (e.target.closest('[data-delete]')) {
      if (confirm(t('confirm_delete'))) {
        data.deleteTask(id);
        toast(t('deleted'), 'info');
        render();
      }
    }
  };

  ['search', 'filter-status', 'filter-category', 'sort'].forEach(id => {
    document.getElementById(id).addEventListener('input', render);
  });

  render();
}