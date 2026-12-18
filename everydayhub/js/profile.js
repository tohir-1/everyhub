// js/profile.js
import { auth } from './auth.js';
import { data } from './dashboard.js';
import { applyTranslations } from './i18n.js';

export function initProfilePage() {
  applyTranslations();
  const user = auth.getCurrentUser();
  if (!user) {
    location.href = 'login.html';
    return;
  }

  document.getElementById('avatar').textContent = (user.name || '?')[0].toUpperCase();
  document.getElementById('profile-name').textContent = user.name;
  document.getElementById('profile-email').textContent = user.email;
  document.getElementById('profile-bio').textContent = user.bio || "Bio qo'shilmagan";

  document.getElementById('s-tasks').textContent = data.getTasks().length;
  document.getElementById('s-notes').textContent = data.getNotes().length;
  document.getElementById('s-shopping').textContent = data.getShopping().length;
  document.getElementById('s-reminders').textContent = data.getReminders().length;
}