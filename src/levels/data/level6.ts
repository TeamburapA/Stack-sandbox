import { defaultConfig } from '../../engine/defaults';
import type { LoadLevel } from '../types';

export const level6: LoadLevel = {
  id: 6,
  part: 2,
  kind: 'load',
  title: { en: 'The database bottleneck', th: 'คอขวดที่ฐานข้อมูล' },
  intro: {
    en: 'A sale brings 1,500 requests per second. You already know the trick: add servers! …But will it work this time? Watch the database closely.',
    th: 'มีโปรลดราคา คนเข้ามา 1,500 คำขอต่อวินาที คุณรู้วิธีแล้วนี่ ก็เพิ่มเซิร์ฟเวอร์สิ! …แต่รอบนี้จะได้ผลไหมนะ? ลองจับตาดูฐานข้อมูลไว้ให้ดี',
  },
  initialGraph: {
    nodes: [
      { id: 'users', config: { kind: 'users', rps: 1500, pattern: 'constant', readRatio: 0.9 } },
      { id: 'lb', config: { kind: 'loadBalancer' } },
      { id: 's1', config: defaultConfig('server') },
      { id: 's2', config: defaultConfig('server') },
      { id: 's3', config: defaultConfig('server') },
      { id: 'db', config: defaultConfig('database') },
    ],
    edges: [
      { id: 'users-lb', from: 'users', to: 'lb' },
      { id: 'lb-s1', from: 'lb', to: 's1' },
      { id: 'lb-s2', from: 'lb', to: 's2' },
      { id: 'lb-s3', from: 'lb', to: 's3' },
      { id: 's1-db', from: 's1', to: 'db' },
      { id: 's2-db', from: 's2', to: 'db' },
      { id: 's3-db', from: 's3', to: 'db' },
    ],
  },
  positions: {
    users: { x: 0, y: 200 },
    lb: { x: 240, y: 200 },
    s1: { x: 480, y: 60 },
    s2: { x: 480, y: 200 },
    s3: { x: 480, y: 340 },
    db: { x: 960, y: 200 },
  },
  lockedNodeIds: ['users', 'lb', 'db'],
  palette: { server: 5, cache: 1 },
  editableTraffic: false,
  editableCacheSize: true,
  objective: { type: 'sustain', minRps: 1500, maxErrorRate: 0.01, holdSeconds: 10 },
  goal: {
    en: 'Handle 1,500 requests/second with less than 1% errors for 10 seconds in a row.',
    th: 'รับ 1,500 คำขอต่อวินาทีให้ได้ โดยมี error ไม่เกิน 1% ติดต่อกัน 10 วินาที',
  },
  hints: [
    {
      en: 'Add a few servers first and see what happens. Which part turns red now?',
      th: 'ลองเพิ่มเซิร์ฟเวอร์ก่อนแล้วดูว่าเกิดอะไรขึ้น ตอนนี้ชิ้นไหนกลายเป็นสีแดง?',
    },
    {
      en: 'Most visitors ask for the same product pages again and again. What if we kept the answers handy instead of asking the database every time?',
      th: 'คนส่วนใหญ่เปิดดูหน้าสินค้าเดิมๆ ซ้ำไปซ้ำมา ถ้าเราจดคำตอบไว้ใกล้มือ ไม่ต้องไปถามฐานข้อมูลทุกครั้งล่ะ?',
    },
    {
      en: 'Put a Cache between the servers and the database: Server → Cache → Database. Then make sure you have enough servers (about 6).',
      th: 'วางที่จดคำตอบ (Cache) ไว้ระหว่างเซิร์ฟเวอร์กับฐานข้อมูล: เซิร์ฟเวอร์ → Cache → ฐานข้อมูล แล้วดูให้มีเซิร์ฟเวอร์พอ (ประมาณ 6 เครื่อง)',
    },
  ],
  quiz: [
    {
      question: {
        en: 'Why didn’t adding more servers fix it on its own?',
        th: 'ทำไมการเพิ่มเซิร์ฟเวอร์อย่างเดียวถึงแก้ปัญหาไม่ได้?',
      },
      choices: [
        { en: 'All servers share one database, and the database was full', th: 'เซิร์ฟเวอร์ทุกเครื่องใช้ฐานข้อมูลตัวเดียวกัน และฐานข้อมูลรับไม่ไหวแล้ว' },
        { en: 'The Load Balancer was broken', th: 'คนแจกงาน (Load Balancer) เสีย' },
        { en: 'Servers can’t talk to each other', th: 'เซิร์ฟเวอร์คุยกันเองไม่ได้' },
      ],
      correctIndex: 0,
      explanation: {
        en: 'A system is only as fast as its slowest shared part — the bottleneck. More servers just send more work to the same database.',
        th: 'ระบบจะเร็วได้แค่เท่ากับชิ้นที่ช้าที่สุดที่ทุกคนต้องใช้ร่วมกัน เรียกว่าคอขวด (bottleneck) การเพิ่มเซิร์ฟเวอร์ก็แค่ส่งงานไปกองที่ฐานข้อมูลตัวเดิมมากขึ้น',
      },
    },
    {
      question: { en: 'Which requests can a Cache NOT help with?', th: 'คำขอแบบไหนที่ Cache ช่วยไม่ได้?' },
      choices: [
        { en: 'Opening a popular product page', th: 'เปิดดูหน้าสินค้ายอดนิยม' },
        { en: 'Placing a new order', th: 'สั่งซื้อสินค้าใหม่' },
      ],
      correctIndex: 1,
      explanation: {
        en: 'A new order must be saved in the database — there is no "remembered answer" for it. Caches help with reads, not writes.',
        th: 'คำสั่งซื้อใหม่ต้องบันทึกลงฐานข้อมูลจริงๆ ไม่มี "คำตอบที่จดไว้" ให้ใช้ Cache จึงช่วยได้แค่การอ่าน ไม่ใช่การเขียน',
      },
    },
  ],
};
