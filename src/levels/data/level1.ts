import type { MvcLevel } from '../types';
import { SAMPLE_CODE } from './sampleCode';

export const level1: MvcLevel = {
  id: 1,
  part: 1,
  kind: 'mvc',
  title: { en: 'Follow your first request', th: 'ตามดูคำขอแรก' },
  intro: {
    en: 'You click on a T-shirt in an online shop. What happens inside the server before the page shows up? Follow the envelope step by step.',
    th: 'คุณกดดูเสื้อยืดในร้านออนไลน์ แล้วข้างในเซิร์ฟเวอร์เกิดอะไรขึ้นบ้างก่อนหน้าเว็บจะขึ้นมา? ลองตามซองจดหมายไปทีละขั้น',
  },
  scenario: {
    request: 'GET /products/5',
    code: SAMPLE_CODE,
    steps: [
      {
        id: 'browser',
        at: 'browser',
        envelope: { en: 'GET /products/5', th: 'GET /products/5' },
        explanation: {
          en: 'You click the T-shirt. Your browser writes a request — "please GET me the page for product 5" — puts it in an envelope and sends it to the server. Think of it as a customer walking into a restaurant with an order.',
          th: 'คุณกดที่เสื้อยืด เบราว์เซอร์เลยเขียนคำขอว่า "ขอหน้าสินค้าหมายเลข 5 หน่อย" (GET) ใส่ซองแล้วส่งไปที่เซิร์ฟเวอร์ เหมือนลูกค้าเดินเข้าร้านอาหารพร้อมออเดอร์',
        },
        codeLines: [],
      },
      {
        id: 'controller',
        at: 'controller',
        envelope: { en: 'show product id = 5', th: 'แสดงสินค้า id = 5' },
        explanation: {
          en: 'The route table says "/products/5 goes to ProductController.show". The Controller is like the waiter taking the order: it does not cook or fetch anything itself — it decides who should do what.',
          th: 'ตารางเส้นทาง (route) บอกว่า "/products/5 ให้ ProductController.show ดูแล" Controller เหมือนพนักงานรับออเดอร์ ไม่ได้ทำอาหารหรือไปหยิบของเอง แค่ตัดสินใจว่าใครต้องทำอะไร',
        },
        codeLines: [1, 6],
      },
      {
        id: 'model',
        at: 'model',
        envelope: { en: 'Product.findById(5)', th: 'Product.findById(5)' },
        explanation: {
          en: 'The Controller asks the Model: "find product 5". The Model knows how the data is stored — like the staff member who knows where everything is in the storeroom.',
          th: 'Controller ขอให้ Model "หาสินค้าหมายเลข 5 ให้หน่อย" Model รู้ว่าข้อมูลเก็บไว้ยังไง เหมือนพนักงานที่รู้ว่าของแต่ละอย่างอยู่ตรงไหนในคลัง',
        },
        codeLines: [7],
      },
      {
        id: 'database',
        at: 'database',
        envelope: { en: 'SELECT * FROM products WHERE id = 5', th: 'SELECT * FROM products WHERE id = 5' },
        explanation: {
          en: 'The Model turns the request into a database query (SQL) and sends it. The Database is the storeroom: it only stores and finds data.',
          th: 'Model แปลงคำขอเป็นคำสั่งค้นหาข้อมูล (SQL) แล้วส่งไปที่ฐานข้อมูล ฐานข้อมูล (Database) ก็คือคลังสินค้า ทำหน้าที่เก็บและค้นหาข้อมูลอย่างเดียว',
        },
        codeLines: [23],
      },
      {
        id: 'model-back',
        at: 'model',
        envelope: { en: "{ name: 'T-shirt', price: '$9' }", th: "{ name: 'เสื้อยืด', price: '299 บาท' }" },
        explanation: {
          en: 'The Database sends back a row of data. The Model turns it into a neat product object and returns it to the Controller.',
          th: 'ฐานข้อมูลส่งข้อมูลกลับมา Model จัดให้เป็นข้อมูลสินค้าที่ใช้งานง่าย แล้วส่งคืนให้ Controller',
        },
        codeLines: [7],
      },
      {
        id: 'view',
        at: 'view',
        envelope: { en: '<h1>T-shirt</h1><p>$9</p>', th: '<h1>เสื้อยืด</h1><p>299 บาท</p>' },
        explanation: {
          en: 'The Controller hands the product to the View. The View is a template with blanks; it fills them in and produces the HTML page — like plating the dish before serving.',
          th: 'Controller ส่งข้อมูลสินค้าให้ View ซึ่งเป็นแม่แบบหน้าเว็บที่มีช่องว่างรอเติม View เติมข้อมูลลงไปจนได้หน้าเว็บ (HTML) เหมือนคนจัดจานก่อนเสิร์ฟ',
        },
        codeLines: [9, 28],
      },
      {
        id: 'done',
        at: 'browser',
        envelope: { en: 'HTML page ✓', th: 'หน้าเว็บ (HTML) ✓' },
        explanation: {
          en: 'The finished page travels back to your browser and appears on screen. That whole trip usually takes a fraction of a second!',
          th: 'หน้าเว็บที่เสร็จแล้วถูกส่งกลับมาที่เบราว์เซอร์แล้วแสดงบนจอ การเดินทางทั้งหมดนี้ปกติใช้เวลาไม่ถึงวินาที!',
        },
        codeLines: [],
        end: true,
      },
    ],
  },
  quiz: [
    {
      question: { en: 'Who talks to the database?', th: 'ใครเป็นคนคุยกับฐานข้อมูล?' },
      choices: [
        { en: 'Controller', th: 'ตัวรับเรื่อง (Controller)' },
        { en: 'Model', th: 'ตัวจัดการข้อมูล (Model)' },
        { en: 'View', th: 'ตัวจัดหน้าเว็บ (View)' },
      ],
      correctIndex: 1,
      explanation: {
        en: 'Only the Model talks to the database. The Controller just asks the Model for what it needs.',
        th: 'มีแค่ Model ที่คุยกับฐานข้อมูล ส่วน Controller แค่ขอสิ่งที่ต้องการจาก Model',
      },
    },
    {
      question: { en: 'What does the View produce?', th: 'View สร้างอะไรออกมา?' },
      choices: [
        { en: 'A database query', th: 'คำสั่งค้นหาข้อมูล (SQL)' },
        { en: 'The HTML page you see', th: 'หน้าเว็บ (HTML) ที่เราเห็น' },
        { en: 'The URL of the page', th: 'ที่อยู่ของหน้าเว็บ (URL)' },
      ],
      correctIndex: 1,
      explanation: {
        en: 'The View fills a template with data and produces the HTML page.',
        th: 'View เอาข้อมูลไปเติมในแม่แบบ แล้วได้ออกมาเป็นหน้าเว็บ (HTML)',
      },
    },
  ],
};
