// js/config.js
export const CONFIG = {
  SUPABASE_URL: localStorage.getItem('eh_supabase_url') || '',
  SUPABASE_ANON_KEY: localStorage.getItem('eh_supabase_key') || '',
  DEMO_MODE: true, // Backend yo'q bo'lsa LocalStorage ishlatiladi
  APP_NAME: 'EverydayHub',
  VERSION: '1.0.0',
  DEFAULT_LANG: 'uz',
  SUPPORTED_LANGS: ['uz', 'en', 'ru'],
};