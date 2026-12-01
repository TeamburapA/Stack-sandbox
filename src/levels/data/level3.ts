import type { MvcLevel } from '../types';
import { SAMPLE_CODE } from './sampleCode';

export const level3: MvcLevel = {
  id: 3,
  part: 1,
  kind: 'mvc',
  title: { en: 'Not found!', th: 'หาไม่เจอ!' },
  intro: {
    en: 'This time you choose which product to open. Try a product that exists (1–5), then come back and try one that doesn’t (like 999). Watch how the path changes.',
    th: 'คราวนี้คุณเลือกเองว่าจะเปิดสินค้าหมายเลขไหน ลองเลขที่มีอยู่จริง (1–5) ก่อน แล้วกลับมาลองเลขที่ไม่มี (เช่น 999) ดูว่าเส้นทางเปลี่ยนไปยังไง',
  },
  scenario: {
    request: 'GET /products/{id}',
    code: SAMPLE_CODE,
    branch: {
      afterStep: 'browser',
      prompt: { en: 'Which product id do you want to open?', th: 'อยากเปิดสินค้าหมายเลขอะไร?' },
      validIds: [1, 2, 3, 4, 5],
      foundStep: 'controller',
      notFoundStep: 'nf-controller',
    },
    steps: [
      {
        id: 'browser',
        at: 'browser',
        envelope: { en: 'GET /products/?', th: 'GET /products/?' },
        explanation: {
          en: 'Type a product number below. Products 1 to 5 exist in our shop.',
          th: 'พิมพ์หมายเลขสินค้าด้านล่าง ร้านเรามีสินค้าหมายเลข 1 ถึง 5',
        },
        codeLines: [1],
      },
      // ---- found path ----
      {
        id: 'controller',
        at: 'controller',
        envelope: { en: 'show product id = {id}', th: 'แสดงสินค้า id = {id}' },
        explanation: {
          en: 'The Controller receives the request for product {id}, same as before.',
          th: 'Controller รับคำขอดูสินค้าหมายเลข {id} เหมือนเดิม',
        },
        codeLines: [6],
      },
      {
        id: 'model',
        at: 'model',
        envelope: { en: 'Product.findById({id})', th: 'Product.findById({id})' },
        explanation: { en: 'It asks the Model to find product {id}.', th: 'ขอให้ Model หาสินค้าหมายเลข {id}' },
        codeLines: [7],
      },
      {
        id: 'database',
        at: 'database',
        envelope: { en: 'SELECT … WHERE id = {id} → 1 row', th: 'SELECT … WHERE id = {id} → เจอ 1 แถว' },
        explanation: { en: 'The Database finds one matching row.', th: 'ฐานข้อมูลเจอข้อมูลที่ตรงกัน 1 แถว' },
        codeLines: [23],
      },
      {
        id: 'model-back',
        at: 'model',
        envelope: { en: "{ name: 'Product {id}', … }", th: "{ name: 'สินค้า {id}', … }" },
        explanation: { en: 'The Model returns the product.', th: 'Model ส่งข้อมูลสินค้ากลับไป' },
        codeLines: [7],
      },
      {
        id: 'view',
        at: 'view',
        envelope: { en: '<h1>Product {id}</h1>', th: '<h1>สินค้า {id}</h1>' },
        explanation: {
          en: 'The Controller checks: "did we get a product?" Yes — so it picks the normal product View.',
          th: 'Controller เช็กว่า "ได้ข้อมูลสินค้ามาไหม?" ได้มา ก็เลยเลือกใช้ View หน้าสินค้าปกติ',
        },
        codeLines: [9, 28],
        next: 'done',
      },
      // ---- not-found path ----
      {
        id: 'nf-controller',
        at: 'controller',
        envelope: { en: 'show product id = {id}', th: 'แสดงสินค้า id = {id}' },
        explanation: {
          en: 'The Controller can’t know yet whether product {id} exists. It does exactly the same thing as always.',
          th: 'Controller ยังไม่รู้ว่าสินค้าหมายเลข {id} มีอยู่จริงไหม ก็เลยทำเหมือนเดิมทุกอย่าง',
        },
        codeLines: [6],
      },
      {
        id: 'nf-model',
        at: 'model',
        envelope: { en: 'Product.findById({id})', th: 'Product.findById({id})' },
        explanation: { en: 'It asks the Model to find product {id}.', th: 'ขอให้ Model หาสินค้าหมายเลข {id}' },
        codeLines: [7],
      },
      {
        id: 'nf-database',
        at: 'database',
        envelope: { en: 'SELECT … WHERE id = {id} → 0 rows', th: 'SELECT … WHERE id = {id} → ไม่เจอเลย' },
        explanation: {
          en: 'The Database searches… and finds nothing. That is not an error for the Database — it simply has no matching row.',
          th: 'ฐานข้อมูลค้นหาแล้ว… ไม่เจออะไรเลย สำหรับฐานข้อมูลแล้วไม่ใช่ความผิดพลาด แค่ไม่มีข้อมูลที่ตรงกัน',
        },
        codeLines: [23],
      },
      {
        id: 'nf-model-back',
        at: 'model',
        envelope: { en: 'null (nothing)', th: 'null (ว่างเปล่า)' },
        explanation: {
          en: 'The Model reports back: "there is no such product". It doesn’t decide what to show — it just reports.',
          th: 'Model รายงานกลับไปว่า "ไม่มีสินค้านี้" Model ไม่ได้ตัดสินใจว่าจะแสดงอะไร แค่รายงานผล',
        },
        codeLines: [7],
      },
      {
        id: 'nf-decide',
        at: 'controller',
        envelope: { en: 'status 404 → notFound', th: 'สถานะ 404 → หน้าไม่พบ' },
        explanation: {
          en: 'Here is where the path splits! The Controller sees "nothing" and decides: send status 404 (Not Found) and use the notFound View instead.',
          th: 'ตรงนี้แหละที่เส้นทางแยก! Controller เห็นว่า "ไม่มีข้อมูล" เลยตัดสินใจส่งสถานะ 404 (ไม่พบ) และเลือกใช้ View หน้าไม่พบแทน',
        },
        codeLines: [8],
      },
      {
        id: 'nf-view',
        at: 'view',
        envelope: { en: '<h1>Sorry, not found</h1>', th: '<h1>ขออภัย ไม่พบสินค้า</h1>' },
        explanation: {
          en: 'The notFound View builds a friendly "not found" page.',
          th: 'View หน้าไม่พบสร้างหน้าเว็บบอกว่า "ไม่พบสินค้า" แบบสุภาพ',
        },
        codeLines: [29, 30],
        next: 'done',
      },
      {
        id: 'done',
        at: 'browser',
        envelope: { en: 'page for /products/{id} ✓', th: 'หน้าเว็บของ /products/{id} ✓' },
        explanation: {
          en: 'The browser shows the result. Press Back a few times and try a different number to see the other path!',
          th: 'เบราว์เซอร์แสดงผลลัพธ์ ลองกดย้อนกลับแล้วใส่เลขอื่นดูอีกเส้นทางหนึ่งสิ!',
        },
        codeLines: [],
        end: true,
      },
    ],
  },
  quiz: [
    {
      question: { en: 'Who decides to show the 404 page?', th: 'ใครเป็นคนตัดสินใจแสดงหน้า 404?' },
      choices: [
        { en: 'Controller', th: 'ตัวรับเรื่อง (Controller)' },
        { en: 'Model', th: 'ตัวจัดการข้อมูล (Model)' },
        { en: 'Database', th: 'ฐานข้อมูล (Database)' },
      ],
      correctIndex: 0,
      explanation: {
        en: 'The Model only reports "nothing found". The Controller decides what to do about it — here, show the 404 View.',
        th: 'Model แค่รายงานว่า "ไม่เจอ" ส่วน Controller เป็นคนตัดสินใจว่าจะทำยังไงต่อ ในที่นี้คือเลือกแสดง View หน้า 404',
      },
    },
  ],
};
