import type { MvcLevel } from '../types';
import { SAMPLE_CODE } from './sampleCode';

export const level2: MvcLevel = {
  id: 2,
  part: 1,
  kind: 'mvc',
  title: { en: 'Place an order', th: 'สั่งซื้อสินค้า' },
  intro: {
    en: 'Reading data is one thing — now let’s save something. You press "Buy" on the T-shirt. Watch how the order gets written into the database.',
    th: 'การอ่านข้อมูลเป็นแบบหนึ่ง คราวนี้มาลองบันทึกข้อมูลกันบ้าง คุณกด "ซื้อ" เสื้อยืด ลองดูว่าคำสั่งซื้อถูกบันทึกลงฐานข้อมูลยังไง',
  },
  scenario: {
    request: 'POST /orders',
    code: SAMPLE_CODE,
    steps: [
      {
        id: 'browser',
        at: 'browser',
        envelope: { en: 'POST /orders { productId: 5, qty: 1 }', th: 'POST /orders { productId: 5, qty: 1 }' },
        explanation: {
          en: 'You press "Buy". This time the browser uses POST, which means "here is some data to save". The form data rides inside the envelope.',
          th: 'คุณกด "ซื้อ" คราวนี้เบราว์เซอร์ใช้ POST ซึ่งแปลว่า "นี่คือข้อมูลที่ต้องการให้บันทึก" ข้อมูลจากฟอร์มถูกใส่ไปในซองด้วย',
        },
        codeLines: [],
      },
      {
        id: 'controller',
        at: 'controller',
        envelope: { en: 'create order: product 5 × 1', th: 'สร้างคำสั่งซื้อ: สินค้า 5 จำนวน 1' },
        explanation: {
          en: 'The route sends POST /orders to OrderController.create. The waiter takes the order slip.',
          th: 'เส้นทาง (route) ส่ง POST /orders ไปให้ OrderController.create เหมือนพนักงานรับใบสั่งอาหาร',
        },
        codeLines: [2, 13],
      },
      {
        id: 'model',
        at: 'model',
        envelope: { en: 'Order.create({ productId: 5, qty: 1 })', th: 'Order.create({ productId: 5, qty: 1 })' },
        explanation: {
          en: 'The Controller asks the Order Model to save the order. It doesn’t care how — that’s the Model’s job.',
          th: 'Controller ขอให้ Model ของคำสั่งซื้อ (Order) บันทึกข้อมูลให้ จะบันทึกยังไงไม่ต้องรู้ เพราะเป็นหน้าที่ของ Model',
        },
        codeLines: [14],
      },
      {
        id: 'database',
        at: 'database',
        envelope: { en: 'INSERT INTO orders … → new id 42', th: 'INSERT INTO orders … → ได้ id ใหม่ 42' },
        explanation: {
          en: 'The Model sends an INSERT command. The Database writes a new row and gives it a number: order #42. Writing usually takes longer than reading.',
          th: 'Model ส่งคำสั่ง INSERT ไป ฐานข้อมูลเขียนข้อมูลแถวใหม่แล้วให้เลขประจำตัวมา: คำสั่งซื้อหมายเลข 42 การเขียนข้อมูลมักใช้เวลานานกว่าการอ่าน',
        },
        codeLines: [24],
      },
      {
        id: 'model-back',
        at: 'model',
        envelope: { en: '{ id: 42 }', th: '{ id: 42 }' },
        explanation: {
          en: 'The Model returns the saved order (with its new id) to the Controller.',
          th: 'Model ส่งคำสั่งซื้อที่บันทึกแล้ว (พร้อมเลขใหม่) กลับไปให้ Controller',
        },
        codeLines: [14],
      },
      {
        id: 'redirect',
        at: 'controller',
        envelope: { en: 'redirect → /orders/42/success', th: 'redirect → /orders/42/success' },
        explanation: {
          en: 'Instead of drawing a page right away, the Controller tells the browser: "go to /orders/42/success". This is a redirect — it stops you from buying twice if you refresh.',
          th: 'แทนที่จะสร้างหน้าเว็บทันที Controller บอกเบราว์เซอร์ว่า "ไปที่ /orders/42/success นะ" เรียกว่าการพาไปหน้าอื่น (redirect) ช่วยกันไม่ให้สั่งซื้อซ้ำเวลากดรีเฟรช',
        },
        codeLines: [15],
      },
      {
        id: 'browser-2',
        at: 'browser',
        envelope: { en: 'GET /orders/42/success', th: 'GET /orders/42/success' },
        explanation: {
          en: 'The browser automatically sends a brand-new GET request for the thank-you page. A second envelope starts its trip!',
          th: 'เบราว์เซอร์ส่งคำขอ GET ใหม่ไปขอหน้าขอบคุณให้เองโดยอัตโนมัติ ซองที่สองเริ่มออกเดินทางแล้ว!',
        },
        codeLines: [3],
      },
      {
        id: 'controller-2',
        at: 'controller',
        envelope: { en: 'show order 42', th: 'แสดงคำสั่งซื้อ 42' },
        explanation: {
          en: 'OrderController.success picks up this new request.',
          th: 'OrderController.success รับคำขอใหม่นี้ไปดูแล',
        },
        codeLines: [17],
      },
      {
        id: 'model-2',
        at: 'model',
        envelope: { en: 'Order.findById(42)', th: 'Order.findById(42)' },
        explanation: {
          en: 'The Controller asks the Model to read order #42 back.',
          th: 'Controller ขอให้ Model อ่านคำสั่งซื้อหมายเลข 42 กลับมา',
        },
        codeLines: [18],
      },
      {
        id: 'database-2',
        at: 'database',
        envelope: { en: 'SELECT * FROM orders WHERE id = 42', th: 'SELECT * FROM orders WHERE id = 42' },
        explanation: {
          en: 'A quick read from the Database — the order we just saved is there.',
          th: 'อ่านข้อมูลจากฐานข้อมูลอีกรอบ คำสั่งซื้อที่เพิ่งบันทึกไปก็อยู่ในนั้นแล้ว',
        },
        codeLines: [25],
      },
      {
        id: 'view',
        at: 'view',
        envelope: { en: '<h1>Thank you! Order #42</h1>', th: '<h1>ขอบคุณที่สั่งซื้อ! หมายเลข 42</h1>' },
        explanation: {
          en: 'The View builds the thank-you page from the order data.',
          th: 'View สร้างหน้าขอบคุณจากข้อมูลคำสั่งซื้อ',
        },
        codeLines: [19],
      },
      {
        id: 'done',
        at: 'browser',
        envelope: { en: 'Thank-you page ✓', th: 'หน้าขอบคุณ ✓' },
        explanation: {
          en: 'Done! One click caused two trips: one to save (POST) and one to show the result (GET).',
          th: 'เสร็จแล้ว! คลิกเดียวทำให้เกิดการเดินทาง 2 รอบ: รอบแรกบันทึกข้อมูล (POST) รอบที่สองแสดงผล (GET)',
        },
        codeLines: [],
        end: true,
      },
    ],
  },
  quiz: [
    {
      question: {
        en: 'Why does the Controller redirect after saving, instead of showing the page directly?',
        th: 'ทำไม Controller ถึงพาไปหน้าอื่น (redirect) หลังบันทึก แทนที่จะแสดงหน้าเลย?',
      },
      choices: [
        { en: 'So refreshing the page doesn’t place the order again', th: 'เพื่อไม่ให้กดรีเฟรชแล้วสั่งซื้อซ้ำ' },
        { en: 'Because the View is broken', th: 'เพราะ View เสีย' },
        { en: 'To make the database faster', th: 'เพื่อให้ฐานข้อมูลทำงานเร็วขึ้น' },
      ],
      correctIndex: 0,
      explanation: {
        en: 'After a redirect, the page you are on came from a GET. Refreshing it just reads again — it does not send the POST (and buy) a second time.',
        th: 'หลัง redirect หน้าที่เราอยู่มาจากคำขอแบบ GET เวลากดรีเฟรชก็แค่อ่านข้อมูลซ้ำ ไม่ได้ส่ง POST (ซื้อ) ซ้ำอีกรอบ',
      },
    },
    {
      question: { en: 'Which kind of request saves new data?', th: 'คำขอแบบไหนใช้บันทึกข้อมูลใหม่?' },
      choices: [
        { en: 'GET', th: 'GET (ขอดูข้อมูล)' },
        { en: 'POST', th: 'POST (ส่งข้อมูลไปบันทึก)' },
      ],
      correctIndex: 1,
      explanation: {
        en: 'GET is for reading. POST sends data for the server to save.',
        th: 'GET ใช้สำหรับอ่านข้อมูล ส่วน POST ใช้ส่งข้อมูลไปให้เซิร์ฟเวอร์บันทึก',
      },
    },
  ],
};
