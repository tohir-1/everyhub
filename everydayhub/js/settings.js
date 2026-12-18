// js/settings.js
import { auth } from './auth.js';
import { storage } from './utils/storage.js';
import { toast } from './utils/toast.js';
import { t, applyTranslations, getLang, setLang } from './i18n.js';
import { getTheme, applyTheme } from './theme.js';

export function initSettingsPage() {
  applyTranslations();
  const user = auth.getCurrentUser();
  if (!user) {
    location.href = 'login.html';
    return;
  }

  document.getElementById('profile-name').value = user.name || '';
  document.getElementById('profile-email').value = user.email || '';
  document.getElementById('profile-bio').value = user.bio || '';
  document.getElementById('theme-select').value = getTheme();
  document.getElementById('lang-select').value = getLang();

  document.getElementById('save-profile').onclick = () => {
    auth.updateProfile({
      name: document.getElementById('profile-name').value.trim() || user.name,
      bio: document.getElementById('profile-bio').value.trim()
    });
    toast(t('saved'), 'success');
  };

  document.getElementById('theme-select').onchange = e => {
    applyTheme(e.target.value);
    toast("Mavzu o'zgartirildi", 'success');
  };

  document.getElementById('lang-select').onchange = e => {
    setLang(e.target.value);
    toast("Til o'zgartirildi", 'success');
  };

  document.getElementById('clear-data').onclick = () => {
    if (!confirm("Barcha ma'lumotlar o'chiriladi. Davom etasizmi?")) return;
    storage.clear();
    toast("Barcha ma'lumotlar o'chirildi", 'info');
    setTimeout(() => location.href = 'index.html', 1000);
  };
}