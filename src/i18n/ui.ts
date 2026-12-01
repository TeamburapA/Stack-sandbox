import type { L10n } from './types';

/** UI strings. Later tasks add keys here. */
export const ui = {
  appName: { en: 'Web Architecture Simulator', th: 'จำลองการทำงานของเว็บ' },

  station_browser: { en: 'Browser', th: 'เบราว์เซอร์ (Browser)' },
  station_controller: { en: 'Controller', th: 'ตัวรับเรื่อง (Controller)' },
  station_model: { en: 'Model', th: 'ตัวจัดการข้อมูล (Model)' },
  station_database: { en: 'Database', th: 'ฐานข้อมูล (Database)' },
  station_view: { en: 'View', th: 'ตัวจัดหน้าเว็บ (View)' },
  stationHint_browser: { en: 'the customer', th: 'ลูกค้า' },
  stationHint_controller: { en: 'takes the order', th: 'พนักงานรับออเดอร์' },
  stationHint_model: { en: 'fetches from the storeroom', th: 'คนไปหยิบของในคลัง' },
  stationHint_database: { en: 'the storeroom', th: 'คลังสินค้า' },
  stationHint_view: { en: 'plates the dish', th: 'คนจัดจาน' },
  player_back: { en: '◀ Back', th: '◀ ย้อน' },
  player_next: { en: 'Next ▶', th: 'ต่อไป ▶' },
  player_auto: { en: '⏩ Auto-play', th: '⏩ เล่นอัตโนมัติ' },
  player_pause: { en: '⏸ Pause', th: '⏸ หยุด' },
  player_showCode: { en: 'Show code', th: 'ดูโค้ด' },
  player_hideCode: { en: 'Hide code', th: 'ซ่อนโค้ด' },
  player_go: { en: 'Go', th: 'ไป' },
  player_envelope: { en: 'Envelope', th: 'ซองจดหมาย' },
  player_step: { en: 'Step {n}', th: 'ขั้นที่ {n}' },

  quiz_title: { en: 'Quick check', th: 'เช็กความเข้าใจ' },
  quiz_correct: { en: 'Correct!', th: 'ถูกต้อง!' },
  quiz_wrong: { en: 'Not quite.', th: 'ยังไม่ใช่นะ' },
  quiz_continue: { en: 'Continue', th: 'ไปต่อ' },
  quiz_progress: { en: 'Question {n} of {total}', th: 'ข้อ {n} จาก {total}' },

  warning_noUsers: {
    en: 'There are no Users yet. Add Users so traffic has somewhere to come from.',
    th: 'ยังไม่มีผู้ใช้ (Users) ลองเพิ่มผู้ใช้เพื่อให้มีคนเข้าเว็บ',
  },
  warning_usersUnconnected: {
    en: 'Users are not connected to anything, so no requests are sent.',
    th: 'ผู้ใช้ (Users) ยังไม่ได้ต่อกับอะไรเลย จึงยังไม่มีคำขอวิ่งเข้าระบบ',
  },
  warning_serverNoData: {
    en: 'This Server has no Database or Cache to get data from, so every request fails.',
    th: 'เซิร์ฟเวอร์นี้ไม่ได้ต่อกับฐานข้อมูล (Database) หรือที่จดคำตอบ (Cache) ทุกคำขอเลยล้มเหลว',
  },
  warning_cacheNoDatabase: {
    en: 'This Cache has no Database behind it, so misses and writes fail.',
    th: 'ที่จดคำตอบ (Cache) นี้ไม่ได้ต่อกับฐานข้อมูล (Database) คำขอที่ไม่มีคำตอบจดไว้และการบันทึกข้อมูลจึงล้มเหลว',
  },
} satisfies Record<string, L10n>;
