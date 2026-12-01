import { defaultConfig } from '../../engine/defaults';
import type { LoadLevel } from '../types';

export const level5: LoadLevel = {
  id: 5,
  part: 2,
  kind: 'load',
  title: { en: 'More servers', th: 'เพิ่มเซิร์ฟเวอร์' },
  intro: {
    en: 'The shop is getting popular: 600 requests per second! One server can’t keep up. You can add servers — but visitors only know one address. Who decides which server gets each request?',
    th: 'ร้านเริ่มดังแล้ว มีคนเข้า 600 คำขอต่อวินาที! เซิร์ฟเวอร์เครื่องเดียวรับไม่ไหว คุณเพิ่มเซิร์ฟเวอร์ได้ แต่ผู้ใช้รู้จักที่อยู่เว็บแค่ที่เดียว แล้วใครจะเป็นคนเลือกว่าคำขอไหนไปเครื่องไหน?',
  },
  initialGraph: {
    nodes: [
      { id: 'users', config: { kind: 'users', rps: 600, pattern: 'constant', readRatio: 0.9 } },
      { id: 'server', config: defaultConfig('server') },
      { id: 'db', config: defaultConfig('database') },
    ],
    edges: [
      { id: 'users-server', from: 'users', to: 'server' },
      { id: 'server-db', from: 'server', to: 'db' },
    ],
  },
  positions: { users: { x: 0, y: 160 }, server: { x: 460, y: 160 }, db: { x: 760, y: 160 } },
  lockedNodeIds: ['users', 'db'],
  palette: { loadBalancer: 1, server: 3 },
  editableTraffic: false,
  editableCacheSize: false,
  objective: { type: 'sustain', minRps: 600, maxErrorRate: 0.01, holdSeconds: 10 },
  goal: {
    en: 'Handle 600 requests/second with less than 1% errors for 10 seconds in a row.',
    th: 'รับ 600 คำขอต่อวินาทีให้ได้ โดยมี error ไม่เกิน 1% ติดต่อกัน 10 วินาที',
  },
  hints: [
    {
      en: 'Drag a Load Balancer from the parts bar. It hands out requests to servers in turn.',
      th: 'ลากคนแจกงาน (Load Balancer) มาจากแถบชิ้นส่วน มันจะแจกคำขอให้เซิร์ฟเวอร์แต่ละเครื่องผลัดกันทำ',
    },
    {
      en: 'Connect Users → Load Balancer → each Server, and every Server → Database. Select the old Users → Server line and press Delete to remove it.',
      th: 'ต่อเส้น ผู้ใช้ → คนแจกงาน → เซิร์ฟเวอร์ทุกเครื่อง และเซิร์ฟเวอร์ทุกเครื่อง → ฐานข้อมูล คลิกเส้นเดิมที่ต่อจากผู้ใช้ไปเซิร์ฟเวอร์แล้วกด Delete เพื่อลบออก',
    },
    {
      en: 'One server handles about 300 requests/second. How many do you need for 600, with a little room to spare?',
      th: 'เซิร์ฟเวอร์ 1 เครื่องรับได้ประมาณ 300 คำขอต่อวินาที ถ้าต้องรับ 600 และเผื่อไว้นิดหน่อย ต้องใช้กี่เครื่อง?',
    },
  ],
  quiz: [
    {
      question: { en: 'What does a Load Balancer do?', th: 'คนแจกงาน (Load Balancer) ทำหน้าที่อะไร?' },
      choices: [
        { en: 'Stores data for the servers', th: 'เก็บข้อมูลให้เซิร์ฟเวอร์' },
        { en: 'Spreads incoming requests across several servers', th: 'กระจายคำขอที่เข้ามาไปให้เซิร์ฟเวอร์หลายเครื่อง' },
        { en: 'Makes each server faster', th: 'ทำให้เซิร์ฟเวอร์แต่ละเครื่องเร็วขึ้น' },
      ],
      correctIndex: 1,
      explanation: {
        en: 'Each server is no faster than before; there are just more of them sharing the work. This is called scaling out (horizontal scaling).',
        th: 'เซิร์ฟเวอร์แต่ละเครื่องไม่ได้เร็วขึ้นเลย แค่มีหลายเครื่องช่วยกันทำงาน วิธีนี้เรียกว่าการขยายแบบเพิ่มจำนวนเครื่อง (horizontal scaling)',
      },
    },
  ],
};
