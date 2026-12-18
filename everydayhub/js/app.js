// js/app.js
import { initTheme, toggleTheme, getTheme } from './theme.js';
import { applyTranslations, setLang, getLang } from './i18n.js';
import { auth } from './auth.js';

initTheme();
applyTranslations();

// Global namespace
window.EH = { auth, getLang, setLang, getTheme, toggleTheme };

// Theme toggle
document.addEventListener('click', e => {
  if (e.target.closest('[data-action="toggle-theme"]')) {
    toggleTheme();
    const icon = getTheme() === 'dark' ? '🌙' : '☀️';
    document.querySelectorAll('[data-action="toggle-theme"]').forEach(b => b.textContent = icon);
  }
  if (e.target.closest('[data-action="logout"]')) {
    auth.logout();
  }
});

// Language switcher
document.addEventListener('change', e => {
  if (e.target.matches('[data-lang-switcher]')) {
    setLang(e.target.value);
  }
});

// Update theme icons on load
document.querySelectorAll('[data-action="toggle-theme"]').forEach(b => {
  b.textContent = getTheme() === 'dark' ? '🌙' : '☀️';
});

// Update theme icons on theme change
document.addEventListener('theme:changed', e => {
  const icon = e.detail.theme === 'dark' ? '🌙' : '☀️';
  document.querySelectorAll('[data-action="toggle-theme"]').forEach(b => b.textContent = icon);
});

// Protected pages
const protectedPages = [
  'dashboard', 'tasks', 'notes', 'shopping', 'reminders',
  'calendar', 'family', 'settings', 'profile', 'notifications', 'help'
];

const currentPage = location.pathname.split('/').pop().replace('.html', '');
if (protectedPages.includes(currentPage)) {
  auth.requireAuth();
}

// Register service worker (PWA)
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('service-worker.js').catch(() => {});
}