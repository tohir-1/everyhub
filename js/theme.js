// js/theme.js
import { storage } from './utils/storage.js';

export function initTheme() {
  const saved = storage.get('theme', 'dark');
  applyTheme(saved);
}

export function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  storage.set('theme', theme);
  document.dispatchEvent(new CustomEvent('theme:changed', { detail: { theme } }));
}

export function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme') || 'dark';
  applyTheme(current === 'dark' ? 'light' : 'dark');
}

export function getTheme() {
  return document.documentElement.getAttribute('data-theme') || 'dark';
}