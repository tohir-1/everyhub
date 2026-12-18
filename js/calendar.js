// js/calendar.js
import { auth } from './auth.js';
import { applyTranslations, getLang } from './i18n.js';

export function initCalendarPage() {
  applyTranslations();
  if (!auth.getCurrentUser()) {
    location.href = 'login.html';
    return;
  }

  let current = new Date();
  current.setDate(1);

  const months = {
    uz: ['Yanvar', 'Fevral', 'Mart', 'Aprel', 'May', 'Iyun',
         'Iyul', 'Avgust', 'Sentabr', 'Oktabr', 'Noyabr', 'Dekabr'],
    en: ['January', 'February', 'March', 'April', 'May', 'June',
         'July', 'August', 'September', 'October', 'November', 'December'],
    ru: ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
         'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь']
  };

  const days = {
    uz: ['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya'],
    en: ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'],
    ru: ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']
  };

  function render() {
    const lang = getLang();
    const year = current.getFullYear();
    const month = current.getMonth();
    document.getElementById('month-title').textContent =
      `${months[lang][month]} ${year}`;

    const grid = document.getElementById('cal-grid');
    grid.innerHTML = '';

    days[lang].forEach(d => {
      const h = document.createElement('div');
      h.className = 'cal-day-header';
      h.textContent = d;
      grid.appendChild(h);
    });

    const firstDay = new Date(year, month, 1);
    const startDow = (firstDay.getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const prevDays = new Date(year, month, 0).getDate();

    for (let i = startDow - 1; i >= 0; i--) {
      const d = prevDays - i;
      const cell = document.createElement('div');
      cell.className = 'cal-day other-month';
      cell.innerHTML = `<div class="num">${d}</div>`;
      grid.appendChild(cell);
    }

    const today = new Date();
    for (let d = 1; d <= daysInMonth; d++) {
      const cell = document.createElement('div');
      const isToday = today.getFullYear() === year &&
                      today.getMonth() === month &&
                      today.getDate() === d;
      cell.className = 'cal-day' + (isToday ? ' today' : '');
      cell.innerHTML = `<div class="num">${d}</div>`;
      grid.appendChild(cell);
    }

    const total = startDow + daysInMonth;
    const remaining = (7 - (total % 7)) % 7;
    for (let d = 1; d <= remaining; d++) {
      const cell = document.createElement('div');
      cell.className = 'cal-day other-month';
      cell.innerHTML = `<div class="num">${d}</div>`;
      grid.appendChild(cell);
    }
  }

  document.getElementById('prev-month').onclick = () => {
    current.setMonth(current.getMonth() - 1);
    render();
  };
  document.getElementById('next-month').onclick = () => {
    current.setMonth(current.getMonth() + 1);
    render();
  };
  document.getElementById('today-btn').onclick = () => {
    current = new Date();
    current.setDate(1);
    render();
  };

  render();
  document.addEventListener('lang:changed', render);
}