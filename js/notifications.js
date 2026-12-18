// js/notifications.js
import { auth } from './auth.js';
import { storage } from './utils/storage.js';
import { toast } from './utils/toast.js';
import { applyTranslations } from './i18n.js';

export function initNotificationsPage() {
  applyTranslations();
  if (!auth.getCurrentUser()) {
    location.href = 'login.html';
    return;
  }

  const listEl = document.getElementById('notif-list');
  const notifs = storage.get('notifications', []);

  if (!notifs.length) {
    listEl.innerHTML = `
      <div class="empty-state">
        <span class="emoji">🔔</span>
        <h3>Bildirishnomalar yo'q</h3>
        <p>Hozircha yangi bildirishnomalar mavjud emas.</p>
      </div>`;
  } else {
    listEl.innerHTML = notifs.map(n => `
      <div class="task-item">
        <div class="task-body">
          <div class="task-title">${n.title}</div>
          <div class="task-meta">${n.body}</div>
        </div>
      </div>
    `).join('');
  }

  document.getElementById('enable-push').onclick = async () => {
    if (!('Notification' in window)) {
      return toast("Brauzeringiz push notification qo'llab-quvvatlamaydi", 'warning');
    }
    const perm = await Notification.requestPermission();
    if (perm === 'granted') {
      toast('Push notifications yoqildi!', 'success');
      new Notification('EverydayHub', {
        body: 'Bildirishnomalar muvaffaqiyatli yoqildi 🎉'
      });
    } else {
      toast('Ruxsat berilmadi', 'warning');
    }
  };
}