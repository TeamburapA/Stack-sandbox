import { defaultConfig } from '../../engine/defaults';
import type { LoadLevel } from '../types';

export const level7: LoadLevel = {
  id: 7,
  part: 2,
  kind: 'load',
  title: { en: 'Flash sale!', th: 'แฟลชเซล!' },
  intro: {
    en: 'At second 10, a flash sale starts and traffic jumps from 400 to 2,000 requests per second for 15 seconds. Lots of people buy, too. Servers and caches cost money — survive the rush without going over budget.',
    th: 'พอถึงวินาทีที่ 10 แฟลชเซลจะเริ่ม คนเข้าเว็บจะพุ่งจาก 400 เป็น 2,000 คำขอต่อวินาทีนาน 15 วินาที และมีคนกดซื้อเยอะด้วย เซิร์ฟเวอร์กับ Cache มีค่าใช้จ่าย ต้องรอดช่วงคนแห่เข้ามาให้ได้โดยไม่เกินงบ',
  },
  initialGraph: {
    nodes: [
      { id: 'users', config: { kind: 'users', rps: 2000, pattern: 'spike', readRatio: 0.85 } },
      { id: 'lb', config: { kind: 'loadBalancer' } },
      { id: 's1', config: defaultConfig('server') },
      { id: 's2', config: defaultConfig('server') },
      { id: 'db', config: defaultConfig('database') },
    ],
    edges: [
      { id: 'users-lb', from: 'users', to: 'lb' },
      { id: 'lb-s1', from: 'lb', to: 's1' },
      { id: 'lb-s2', from: 'lb', to: 's2' },
      { id: 's1-db', from: 's1', to: 'db' },
      { id: 's2-db', from: 's2', to: 'db' },
    ],
  },
  positions: {
    users: { x: 0, y: 220 },
    lb: { x: 240, y: 220 },
    s1: { x: 480, y: 140 },
    s2: { x: 480, y: 300 },
    db: { x: 960, y: 220 },
  },
  lockedNodeIds: ['users', 'lb', 'db'],
  palette: { server: 8, cache: 1 },
  editableTraffic: false,
  editableCacheSize: true,
  budget: 1200,
  objective: { type: 'surviveWindow', fromS: 10, toS: 25, maxErrorRate: 0.01 },
  goal: {
    en: 'Keep errors under 1% during the whole sale (seconds 10–25) and stay within the budget.',
    th: 'คุม error ให้ไม่เกิน 1% ตลอดช่วงแฟลชเซล (วินาทีที่ 10–25) และใช้เงินไม่เกินงบ',
  },
  hints: [
    {
      en: 'You learned two tools: more servers and a Cache. This time you need both.',
      th: 'คุณได้เรียนเครื่องมือมาแล้วสองอย่าง คือเพิ่มเซิร์ฟเวอร์กับใช้ Cache รอบนี้ต้องใช้ทั้งคู่',
    },
    {
      en: '15% of requests are orders (writes) — they always go to the database. Every read that misses the Cache goes there too. A bigger Cache misses less often.',
      th: '15% ของคำขอเป็นการสั่งซื้อ (เขียนข้อมูล) ซึ่งต้องไปที่ฐานข้อมูลเสมอ คำขออ่านที่ไม่มีคำตอบจดไว้ใน Cache ก็ต้องไปที่ฐานข้อมูลเหมือนกัน Cache ใหญ่ขึ้นก็พลาดน้อยลง',
    },
    {
      en: 'At the peak you need roughly 8 servers. With a large Cache that fits the budget exactly.',
      th: 'ตอนพีคต้องใช้เซิร์ฟเวอร์ประมาณ 8 เครื่อง ถ้าใช้ Cache ขนาดใหญ่จะพอดีงบเป๊ะ',
    },
  ],
  quiz: [
    {
      question: {
        en: 'Why does a flash sale need more capacity than an ordinary day with the same total visitors?',
        th: 'ทำไมแฟลชเซลถึงต้องเตรียมระบบมากกว่าวันปกติ ถึงแม้จำนวนคนทั้งวันจะเท่ากัน?',
      },
      choices: [
        { en: 'Everyone arrives at the same moment, so the peak is much higher', th: 'ทุกคนเข้ามาพร้อมกัน ช่วงพีคเลยสูงกว่ามาก' },
        { en: 'Sale pages are bigger', th: 'หน้าเว็บช่วงลดราคามีขนาดใหญ่กว่า' },
      ],
      correctIndex: 0,
      explanation: {
        en: 'Systems have to be ready for the busiest second, not the average. That is why ticket and sale websites so often crash.',
        th: 'ระบบต้องรับไหวในวินาทีที่คนเยอะที่สุด ไม่ใช่แค่ค่าเฉลี่ย เพราะแบบนี้เว็บขายบัตรคอนเสิร์ตหรือเว็บลดราคาถึงชอบล่ม',
      },
    },
  ],
};
