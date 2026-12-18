// js/utils/date.js
export function formatDate(date, lang = 'uz') {
  if (!date) return '';
  const d = new Date(date);
  const locales = { uz: 'uz-UZ', en: 'en-US', ru: 'ru-RU' };
  return d.toLocaleDateString(locales[lang] || 'en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}

export function formatTime(date, lang = 'uz') {
  if (!date) return '';
  const d = new Date(date);
  const locales = { uz: 'uz-UZ', en: 'en-US', ru: 'ru-RU' };
  return d.toLocaleTimeString(locales[lang] || 'en-US', {
    hour: '2-digit',
    minute: '2-digit'
  });
}

export function formatDateTime(date, lang = 'uz') {
  if (!date) return '';
  return `${formatDate(date, lang)} · ${formatTime(date, lang)}`;
}

export function isToday(date) {
  if (!date) return false;
  return new Date(date).toDateString() === new Date().toDateString();
}

export function isOverdue(date) {
  if (!date) return false;
  return new Date(date) < new Date() && !isToday(date);
}

export function timeAgo(date, lang = 'uz') {
  if (!date) return '';
  const diff = (Date.now() - new Date(date)) / 1000;
  const units = lang === 'ru'
    ? [[60, 'сек'], [3600, 'мин'], [86400, 'ч'], [604800, 'д']]
    : lang === 'en'
      ? [[60, 's'], [3600, 'm'], [86400, 'h'], [604800, 'd']]
      : [[60, 'son'], [3600, 'daq'], [86400, 'kun'], [604800, 'hafta']];

  if (diff < 60) {
    return lang === 'ru' ? 'только что' : lang === 'en' ? 'just now' : 'hozirgina';
  }

  for (let i = 0; i < units.length; i++) {
    if (diff < units[i][0]) {
      const val = Math.floor(diff / (units[i - 1]?.[0] || 1));
      return `${val} ${units[i][1]}`;
    }
  }
  return formatDate(date, lang);
}