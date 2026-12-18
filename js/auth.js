// js/auth.js
import { storage } from './utils/storage.js';
import { toast } from './utils/toast.js';
import { t } from './i18n.js';

const USERS_KEY = 'users';
const SESSION_KEY = 'session';

function hash(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = ((h << 5) - h) + str.charCodeAt(i);
    h |= 0;
  }
  return 'h' + Math.abs(h).toString(36);
}

export const auth = {
  getCurrentUser() {
    const session = storage.get(SESSION_KEY);
    if (!session) return null;
    const users = storage.get(USERS_KEY, {});
    return users[session.email] || null;
  },

  isLoggedIn() {
    return !!this.getCurrentUser();
  },

  register({ name, email, password }) {
    email = email.trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(email)) throw new Error(t('invalid_email'));
    if (password.length < 6) throw new Error(t('password_short'));

    const users = storage.get(USERS_KEY, {});
    if (users[email]) throw new Error(t('email_exists'));

    const user = {
      id: storage.uid(),
      name: name.trim(),
      email,
      passwordHash: hash(password),
      avatar: '',
      bio: '',
      country: '',
      lang: 'uz',
      createdAt: new Date().toISOString(),
      role: 'user'
    };

    users[email] = user;
    storage.set(USERS_KEY, users);
    storage.set(SESSION_KEY, { email, loggedInAt: new Date().toISOString() });
    return user;
  },

  login({ email, password }) {
    email = email.trim().toLowerCase();
    const users = storage.get(USERS_KEY, {});
    const user = users[email];
    if (!user || user.passwordHash !== hash(password)) {
      throw new Error(t('wrong_creds'));
    }
    storage.set(SESSION_KEY, { email, loggedInAt: new Date().toISOString() });
    return user;
  },

  logout() {
    storage.remove(SESSION_KEY);
    toast(t('logged_out'), 'info');
    setTimeout(() => location.href = 'index.html', 600);
  },

  requireAuth() {
    if (!this.isLoggedIn()) {
      toast(t('login_required'), 'warning');
      setTimeout(() => location.href = 'login.html', 800);
      return false;
    }
    return true;
  },

  updateProfile(patch) {
    const user = this.getCurrentUser();
    if (!user) return;
    const users = storage.get(USERS_KEY, {});
    users[user.email] = { ...user, ...patch };
    storage.set(USERS_KEY, users);
    return users[user.email];
  }
};