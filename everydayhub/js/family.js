// js/family.js
import { auth } from './auth.js';
import { storage } from './utils/storage.js';
import { toast } from './utils/toast.js';
import { t, applyTranslations, getLang } from './i18n.js';

export function initFamilyPage() {
  applyTranslations();
  const user = auth.getCurrentUser();
  if (!user) {
    location.href = 'login.html';
    return;
  }

  const langSwitcher = document.querySelector('[data-lang-switcher]');
  if (langSwitcher) langSwitcher.value = getLang();

  const esc = s => String(s || '').replace(/[&<>"]/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'
  }[c]));

  const KEY = 'families';
  const listEl = document.getElementById('families-list');

  function getFamilies() { return storage.get(KEY, []); }
  function saveFamilies(list) { storage.set(KEY, list); }

  function render() {
    const families = getFamilies();
    if (!families.length) {
      listEl.innerHTML = `
        <div class="empty-state">
          <span class="emoji">👨‍👩‍👧</span>
          <h3>Hali oilalar yo'q</h3>
          <p>Yuqoridagi forma orqali birinchi oilani yarating.</p>
        </div>`;
      return;
    }
    listEl.innerHTML = families.map(f => `
      <div class="card mb-3" data-id="${f.id}">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap">
          <div>
            <h3 style="margin-bottom:4px">${esc(f.name)}</h3>
            <div class="text-muted text-sm">
              ${f.members.length} a'zo · Yaratilgan: ${new Date(f.createdAt).toLocaleDateString()}
            </div>
          </div>
          <div style="display:flex;gap:8px">
            <button class="btn btn-sm btn-ghost" data-copy>🔗 Havola</button>
            <button class="btn btn-sm btn-danger" data-delete>🗑️</button>
          </div>
        </div>
        <div style="margin-top:16px;display:flex;gap:8px;flex-wrap:wrap">
          ${f.members.map(m => `
            <div class="avatar avatar-sm" title="${esc(m)}">${esc(m[0].toUpperCase())}</div>
          `).join('')}
          <button class="btn btn-sm btn-ghost" data-add-member>+ A'zo</button>
        </div>
      </div>
    `).join('');
  }

  document.getElementById('create-btn').onclick = () => {
    const name = document.getElementById('family-name').value.trim();
    if (!name) return toast('Nom kiriting', 'warning');
    const list = getFamilies();
    list.push({
      id: storage.uid(),
      name,
      members: [user.name],
      createdAt: new Date().toISOString(),
      owner: user.email
    });
    saveFamilies(list);
    document.getElementById('family-name').value = '';
    toast('Oila yaratildi!', 'success');
    render();
  };

  listEl.onclick = e => {
    const card = e.target.closest('[data-id]');
    if (!card) return;
    const id = card.dataset.id;

    if (e.target.closest('[data-copy]')) {
      const link = `${location.origin}/family.html?invite=${id}`;
      navigator.clipboard?.writeText(link);
      toast('Taklif havolasi nusxalandi: ' + link, 'success', 4000);
    } else if (e.target.closest('[data-add-member]')) {
      const name = prompt("A'zo ismini kiriting:");
      if (!name) return;
      const list = getFamilies();
      const fam = list.find(f => f.id === id);
      if (fam) {
        fam.members.push(name.trim());
        saveFamilies(list);
        render();
        toast("A'zo qo'shildi", 'success');
      }
    } else if (e.target.closest('[data-delete]')) {
      if (confirm(t('confirm_delete'))) {
        saveFamilies(getFamilies().filter(f => f.id !== id));
        toast("O'chirildi", 'info');
        render();
      }
    }
  };

  render();
}