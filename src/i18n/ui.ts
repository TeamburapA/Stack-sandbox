import type { L10n } from './types';

/** UI strings. Later tasks add keys here. */
export const ui = {
  appName: { en: 'Web Architecture Simulator', th: 'จำลองการทำงานของเว็บ' },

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
