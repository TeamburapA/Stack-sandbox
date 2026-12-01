import { defaultConfig } from '../../engine/defaults';
import type { LoadLevel } from '../types';

export const level4: LoadLevel = {
  id: 4,
  part: 2,
  kind: 'load',
  title: { en: 'One server, many visitors', th: 'เซิร์ฟเวอร์เดียว คนเข้าเยอะ' },
  intro: {
    en: 'Now zoom out. Each dot on the lines is a group of about 10 requests — 10 envelopes like the ones you followed. Our shop runs on one server. How many visitors can it handle before it falls over?',
    th: 'ทีนี้ลองซูมออกมาดูภาพรวม จุดแต่ละจุดบนเส้นคือคำขอประมาณ 10 คำขอ หรือซองจดหมายแบบที่เพิ่งตามดูไป 10 ซอง ร้านเรามีเซิร์ฟเวอร์อยู่เครื่องเดียว จะรับคนได้แค่ไหนก่อนจะล่ม?',
  },
  initialGraph: {
    nodes: [
      { id: 'users', config: { kind: 'users', rps: 100, pattern: 'constant', readRatio: 0.9 } },
      { id: 'server', config: defaultConfig('server') },
      { id: 'db', config: defaultConfig('database') },
    ],
    edges: [
      { id: 'users-server', from: 'users', to: 'server' },
      { id: 'server-db', from: 'server', to: 'db' },
    ],
  },
  positions: { users: { x: 0, y: 120 }, server: { x: 320, y: 120 }, db: { x: 640, y: 120 } },
  lockedNodeIds: ['users', 'server', 'db'],
  palette: {},
  editableTraffic: true,
  maxRps: 1000,
  editableCacheSize: false,
  objective: { type: 'causeCrash' },
  goal: {
    en: 'Press ▶ Run, then drag the traffic slider up until the server crashes 💥.',
    th: 'กด ▶ เริ่ม แล้วค่อยๆ เลื่อนแถบจำนวนคนขึ้นจนกว่าเซิร์ฟเวอร์จะล่ม 💥',
  },
  hints: [
    {
      en: 'Watch the little bar above the server: that is its queue — requests waiting their turn.',
      th: 'ดูแถบเล็กๆ เหนือเซิร์ฟเวอร์ไว้ นั่นคือคิว หรือคำขอที่กำลังรอคิวอยู่',
    },
    {
      en: 'The server can work on only 10 requests at the same time. When more arrive, they queue. When the queue is full, new visitors get an error.',
      th: 'เซิร์ฟเวอร์ทำงานพร้อมกันได้แค่ 10 คำขอ ถ้ามีเข้ามามากกว่านั้นก็ต้องต่อคิว พอคิวเต็ม คนที่มาใหม่จะเจอ error',
    },
    {
      en: 'Try somewhere around 400–600 requests per second and wait a few seconds.',
      th: 'ลองตั้งไว้ประมาณ 400–600 คำขอต่อวินาที แล้วรอสักครู่',
    },
  ],
  quiz: [
    {
      question: {
        en: 'Roughly when did errors start appearing?',
        th: 'error เริ่มโผล่ขึ้นมาตอนประมาณกี่คำขอต่อวินาที?',
      },
      choices: [
        { en: 'Around 50 requests/second', th: 'ประมาณ 50 คำขอ/วินาที' },
        { en: 'Around 300 requests/second', th: 'ประมาณ 300 คำขอ/วินาที' },
        { en: 'Only above 5,000 requests/second', th: 'เกิน 5,000 คำขอ/วินาทีขึ้นไป' },
      ],
      correctIndex: 1,
      explanation: {
        en: 'Each request keeps the server busy for about 30 ms and it works on 10 at once, so it handles roughly 300 per second. Beyond that the queue fills up and requests fail.',
        th: 'แต่ละคำขอใช้เวลาเซิร์ฟเวอร์ประมาณ 30 มิลลิวินาที และทำพร้อมกันได้ 10 คำขอ จึงรับได้ราวๆ 300 คำขอต่อวินาที ถ้าเกินกว่านั้นคิวจะเต็มแล้วคำขอก็เริ่มล้มเหลว',
      },
    },
    {
      question: { en: 'Why did the server finally crash?', th: 'ทำไมสุดท้ายเซิร์ฟเวอร์ถึงล่ม?' },
      choices: [
        { en: 'Its queue stayed full for too long', th: 'คิวเต็มติดต่อกันนานเกินไป' },
        { en: 'The database was deleted', th: 'ฐานข้อมูลถูกลบ' },
        { en: 'The browser was too slow', th: 'เบราว์เซอร์ช้าเกินไป' },
      ],
      correctIndex: 0,
      explanation: {
        en: 'Real servers run out of memory and threads when overloaded for a while. Here, a queue that stays full for 3 seconds makes the server crash and restart.',
        th: 'เซิร์ฟเวอร์จริงๆ จะหน่วยความจำและกำลังประมวลผลไม่พอถ้าโหลดเกินอยู่นานๆ ในเกมนี้ ถ้าคิวเต็มติดต่อกัน 3 วินาที เซิร์ฟเวอร์จะล่มแล้วรีสตาร์ต',
      },
    },
  ],
};
