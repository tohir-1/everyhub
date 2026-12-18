// js/notes.js
import { auth } from './auth.js';
import { data } from './dashboard.js';
import { toast } from './utils/toast.js';
import { t, applyTranslations, getLang } from './i18n.js';
import { formatDate } from './utils/date.js';

export function initNotesPage() {
  applyTranslations();
  if (!auth.getCurrentUser()) {
    location.href = 'login.html';
    return;
  }
  document.querySelector('[data-lang-switcher]').value = getLang();

  const esc = s => String(s || '').replace(/[&<>"]/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'
  }[c]));

  const gridEl = document.getElementById('notes-grid');
  const modal = document.getElementById('note-modal');
  let editingId = null;
  let selectedColor = '#6366f1';

  function render() {
    let notes = data.getNotes();
    const q = document.getElementById('search').value.toLowerCase().trim();
    if (q) notes = notes.filter(n =>
      n.title.toLowerCase().includes(q) ||
      (n.content || '').toLowerCase().includes(q)
    );

    notes = [...notes].sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0));

    if (!notes.length) {
      gridEl.innerHTML = `
        <div class="empty-state" style="grid-column:1/-1">
          <span class="emoji">📝</span>
          <h3>${t('no_data')}</h3>
          <p>${t('empty_notes')}</p>
        </div>`;
      return;
    }

    gridEl.innerHTML = notes.map(n => `
      <div class="note-card" style="border-left-color:${n.color}" data-id="${n.id}">
        <button class="pin-btn ${n.pinned ? 'pinned' : ''}" data-pin title="Pin">
          ${n.pinned ? '📌' : '📍'}
        </button>
        <div class="note-title">${esc(n.title)}</div>
        <div class="note-content">${esc(n.content || '')}</div>
        <div class="note-date">${formatDate(n.createdAt, getLang())}</div>
        <div style="display:flex;gap:4px;margin-top:10px">
          <button class="btn btn-icon btn-ghost btn-sm" data-edit>✏️</button>
          <button class="btn btn-icon btn-ghost btn-sm" data-delete>🗑️</button>
        </div>
      </div>
    `).join('');
  }

  function openModal(note = null) {
    editingId = note?.id || null;
    document.getElementById('modal-title').textContent = note ? 'Tahrirlash' : 'Yangi qayd';
    document.getElementById('note-title').value = note?.title || '';
    document.getElementById('note-content').value = note?.content || '';
    selectedColor = note?.color || '#6366f1';
    document.querySelectorAll('.color-swatch').forEach(s => {
      s.classList.toggle('active', s.dataset.color === selectedColor);
    });
    modal.classList.add('open');
  }

  document.getElementById('add-btn').onclick = () => openModal();
  document.querySelectorAll('[data-close-modal]').forEach(b =>
    b.onclick = () => modal.classList.remove('open')
  );
  modal.onclick = e => { if (e.target === modal) modal.classList.remove('open'); };

  document.getElementById('color-picker').onclick = e => {
    const sw = e.target.closest('.color-swatch');
    if (!sw) return;
    selectedColor = sw.dataset.color;
    document.querySelectorAll('.color-swatch').forEach(s =>
      s.classList.toggle('active', s === sw)
    );
  };

  document.getElementById('save-note').onclick = () => {
    const title = document.getElementById('note-title').value.trim();
    if (!title) return toast('Sarlavha kiriting', 'warning');
    const payload = {
      title,
      content: document.getElementById('note-content').value.trim(),
      color: selectedColor
    };
    if (editingId) {
      data.updateNote(editingId, payload);
      toast(t('updated'), 'success');
    } else {
      data.addNote(payload);
      toast(t('created'), 'success');
    }
    modal.classList.remove('open');
    render();
  };

  gridEl.onclick = e => {
    const card = e.target.closest('[data-id]');
    if (!card) return;
    const id = card.dataset.id;
    if (e.target.closest('[data-pin]')) {
      const n = data.getNotes().find(x => x.id === id);
      data.updateNote(id, { pinned: !n.pinned });
      render();
    } else if (e.target.closest('[data-edit]')) {
      openModal(data.getNotes().find(x => x.id === id));
    } else if (e.target.closest('[data-delete]')) {
      if (confirm(t('confirm_delete'))) {
        data.deleteNote(id);
        toast(t('deleted'), 'info');
        render();
      }
    }
  };

  document.getElementById('search').addEventListener('input', render);
  render();
}