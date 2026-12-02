import type { CoachQA, CoachTopic, CoachTopicData } from './types';

/**
 * Pre-written coach content. There is no live AI: every answer here was written
 * by hand for the lesson it belongs to. GENERAL questions are searchable everywhere.
 */
export const GENERAL: CoachQA[] = [
  {
    id: 'g-request',
    q: { en: 'What is a request?', th: 'คำขอ (request) คืออะไร?' },
    a: [
      {
        en: '**A request is one message from a browser to a website.** Opening a page, pressing “Buy” or loading a picture each sends one.',
        th: '**คำขอคือข้อความหนึ่งชิ้นที่เบราว์เซอร์ส่งไปหาเว็บ** เช่น เปิดหน้าเว็บ กดปุ่ม “ซื้อ” หรือโหลดรูป ก็นับเป็นหนึ่งคำขอ',
      },
      {
        en: 'In this simulator each request is an envelope. On the system map, one moving dot stands for about 10 of them.',
        th: 'ในเกมนี้คำขอหนึ่งอันคือซองจดหมายหนึ่งซอง ส่วนบนแผนผังระบบ จุดที่วิ่งหนึ่งจุดแทนคำขอประมาณ 10 อัน',
      },
    ],
  },
  {
    id: 'g-server',
    q: { en: 'What is a server?', th: 'เซิร์ฟเวอร์คืออะไร?' },
    a: [
      {
        en: '**A server is a computer that waits for requests and answers them.** It runs the website’s code: the Controller, Model and View.',
        th: '**เซิร์ฟเวอร์คือคอมพิวเตอร์ที่คอยรับคำขอแล้วตอบกลับ** มันรันโค้ดของเว็บ ได้แก่ Controller, Model และ View',
      },
      {
        en: 'It can only work on a few requests at the same moment, which is why a busy website needs more than one.',
        th: 'มันทำงานพร้อมกันได้แค่ไม่กี่คำขอ เว็บที่คนเข้าเยอะจึงต้องมีเซิร์ฟเวอร์มากกว่าหนึ่งเครื่อง',
      },
    ],
  },
  {
    id: 'g-database',
    q: { en: 'What is a database?', th: 'ฐานข้อมูลคืออะไร?' },
    a: [
      {
        en: '**A database is where a website keeps its data for good** — products, users, orders. It is like the shop’s storeroom.',
        th: '**ฐานข้อมูลคือที่ที่เว็บเก็บข้อมูลไว้ถาวร** เช่น สินค้า ผู้ใช้ ออเดอร์ เหมือนคลังสินค้าของร้าน',
      },
      {
        en: 'Servers ask it questions such as “give me product 5” or “save this order”, and every server shares the same one.',
        th: 'เซิร์ฟเวอร์จะถามมันเช่น “ขอข้อมูลสินค้าเบอร์ 5” หรือ “บันทึกออเดอร์นี้” และเซิร์ฟเวอร์ทุกเครื่องใช้ฐานข้อมูลตัวเดียวกัน',
      },
    ],
  },
  {
    id: 'g-mvc',
    q: { en: 'Remind me what MVC means', th: 'MVC ย่อมาจากอะไรนะ?' },
    a: [
      {
        en: '**MVC splits a website’s code into three jobs.** The Controller takes the request, the Model fetches or saves data, and the View builds the page you see.',
        th: '**MVC คือการแบ่งโค้ดของเว็บเป็น 3 หน้าที่** Controller รับคำขอ, Model ไปดึงหรือบันทึกข้อมูล และ View สร้างหน้าเว็บที่เราเห็น',
      },
      {
        en: 'Restaurant version: the waiter takes your order, the kitchen gets the ingredients, and someone plates the dish.',
        th: 'ถ้าเทียบกับร้านอาหาร: พนักงานรับออเดอร์ ครัวไปเอาวัตถุดิบ แล้วมีคนจัดจานก่อนเสิร์ฟ',
      },
    ],
  },
  {
    id: 'g-crash',
    q: { en: 'Why do websites crash?', th: 'ทำไมเว็บถึงล่ม?' },
    a: [
      {
        en: '**Usually because more requests arrive than the system can finish.** The extra ones wait in queues, the queues fill up, and the overloaded part stops answering.',
        th: '**ส่วนใหญ่เป็นเพราะคำขอเข้ามาเร็วกว่าที่ระบบทำเสร็จ** คำขอที่เกินต้องรอคิว พอคิวเต็มก็รับไม่ไหวจนชิ้นนั้นหยุดตอบ',
      },
      {
        en: 'In this simulator a server whose queue stays full for 3 seconds crashes and needs 5 seconds to restart.',
        th: 'ในเกมนี้ ถ้าคิวของเซิร์ฟเวอร์เต็มติดกัน 3 วินาที มันจะล่มและต้องใช้เวลา 5 วินาทีในการรีสตาร์ต',
      },
    ],
  },
  {
    id: 'g-lb',
    q: { en: 'What is a Load Balancer?', th: 'Load Balancer คืออะไร?' },
    a: [
      {
        en: '**A Load Balancer hands each incoming request to one of several servers, in turn.** Visitors only see one address; it decides which server does the work.',
        th: '**Load Balancer คือคนแจกงาน ส่งคำขอที่เข้ามาให้เซิร์ฟเวอร์หลายเครื่องผลัดกันทำ** คนเข้าเว็บเห็นแค่ที่อยู่เดียว มันเป็นคนเลือกว่าเครื่องไหนจะทำงาน',
      },
      {
        en: 'It skips servers that are down, so one crash doesn’t take the whole site with it.',
        th: 'มันจะข้ามเครื่องที่ล่มอยู่ เครื่องเดียวล่มจึงไม่ทำให้ทั้งเว็บล่มตาม',
      },
    ],
  },
  {
    id: 'g-cache',
    q: { en: 'What does a Cache do?', th: 'Cache ทำหน้าที่อะไร?' },
    a: [
      {
        en: '**A Cache remembers answers that are asked for often**, so the database doesn’t have to look them up every time.',
        th: '**Cache คือที่จดคำตอบที่ถูกถามบ่อยๆ** ฐานข้อมูลจะได้ไม่ต้องไปค้นใหม่ทุกครั้ง',
      },
      {
        en: 'It starts empty and warms up as visitors ask for the same pages. It only helps with reading; new orders must still be saved in the database.',
        th: 'ตอนแรกมันยังว่าง แล้วค่อยๆ จดเพิ่มเมื่อมีคนเปิดหน้าเดิมซ้ำ มันช่วยได้แค่การอ่านข้อมูล ส่วนออเดอร์ใหม่ยังต้องบันทึกลงฐานข้อมูลเสมอ',
      },
    ],
  },
];

const TOPICS: Record<CoachTopic, CoachTopicData> = {
  home: {
    intro: [
      {
        en: '**Welcome!** This is a hands-on way to see how websites work behind the scenes.',
        th: '**ยินดีต้อนรับ!** ที่นี่คุณจะได้ลงมือดูว่าเว็บทำงานเบื้องหลังยังไง',
      },
      {
        en: 'Part 1 follows one request through the code. Part 2 sends thousands of visitors at a system so you can watch it struggle — and fix it.',
        th: 'ส่วนที่ 1 ตามดูคำขอเดียววิ่งผ่านโค้ด ส่วนที่ 2 ปล่อยคนเป็นพันๆ เข้าระบบ ให้คุณดูว่ามันรับไม่ไหวยังไงแล้วลองแก้',
      },
    ],
    questions: [
      {
        id: 'home-where',
        q: { en: 'Where should I start?', th: 'ควรเริ่มจากตรงไหนดี?' },
        a: [
          {
            en: '**Start with Level 1 if this is new to you.** Each level takes only a few minutes and builds on the one before.',
            th: '**ถ้ายังไม่คุ้นเรื่องนี้ ให้เริ่มที่ด่าน 1** แต่ละด่านใช้เวลาไม่กี่นาที และต่อยอดจากด่านก่อนหน้า',
          },
          {
            en: 'Already know MVC? Skip a level with “Skip this level”, or skip everything and go straight to the Sandbox.',
            th: 'ถ้ารู้เรื่อง MVC แล้ว กด “ข้ามด่านนี้” ได้ หรือข้ามทั้งหมดแล้วไป Sandbox เลยก็ได้',
          },
        ],
      },
      {
        id: 'home-crash',
        q: { en: 'Why do websites crash?', th: 'ทำไมเว็บถึงล่ม?' },
        a: GENERAL.find((x) => x.id === 'g-crash')!.a,
      },
      {
        id: 'home-mvc',
        q: { en: 'Remind me what MVC means', th: 'MVC ย่อมาจากอะไรนะ?' },
        a: GENERAL.find((x) => x.id === 'g-mvc')!.a,
      },
      {
        id: 'home-progress',
        q: { en: 'Is my progress saved?', th: 'ความคืบหน้าถูกบันทึกไว้ไหม?' },
        a: [
          {
            en: '**Yes, in this browser.** Finished and skipped levels are remembered on this device, with no account needed.',
            th: '**บันทึกไว้ในเบราว์เซอร์นี้** ด่านที่ผ่านหรือข้ามไว้จะถูกจำไว้ในเครื่องนี้ ไม่ต้องสมัครบัญชี',
          },
          {
            en: 'Clearing your browser data, or opening the site on another device, starts you from the beginning.',
            th: 'ถ้าล้างข้อมูลเบราว์เซอร์หรือเปิดจากเครื่องอื่น จะเริ่มใหม่ตั้งแต่ต้น',
          },
        ],
      },
      {
        id: 'home-sandbox',
        q: { en: 'What is the Sandbox?', th: 'Sandbox คืออะไร?' },
        a: [
          {
            en: '**The Sandbox is free play.** Build any system you like from the parts, set the traffic, and see what breaks.',
            th: '**Sandbox คือโหมดเล่นอิสระ** ต่อระบบแบบไหนก็ได้จากชิ้นส่วนที่มี ตั้งจำนวนคนเข้า แล้วดูว่าอะไรพัง',
          },
          {
            en: 'It unlocks after Level 4, or straight away with “Skip all lessons”.',
            th: 'จะปลดล็อกหลังผ่านด่าน 4 หรือปลดทันทีด้วยปุ่ม “ข้ามบทเรียนทั้งหมด”',
          },
        ],
      },
    ],
  },

  level1: {
    intro: [
      {
        en: '**Follow one envelope.** Press “Next step” and watch the request travel from the browser through the Controller, Model and database, then back as a page.',
        th: '**ตามดูซองจดหมายหนึ่งซอง** กด “ขั้นถัดไป” แล้วดูคำขอวิ่งจากเบราว์เซอร์ผ่าน Controller, Model และฐานข้อมูล แล้วกลับมาเป็นหน้าเว็บ',
      },
      {
        en: 'Turn on the code view to see which line is working at each step.',
        th: 'เปิดดูโค้ดเพื่อดูว่าแต่ละขั้นโค้ดบรรทัดไหนกำลังทำงาน',
      },
    ],
    questions: [
      {
        id: 'l1-why-model',
        q: { en: 'Why doesn’t the Controller get the data itself?', th: 'ทำไม Controller ไม่ไปเอาข้อมูลเอง?' },
        a: [
          {
            en: '**Keeping jobs separate keeps code tidy.** If the shop moves to a new database, only the Model changes — the Controller and View don’t need to know.',
            th: '**แยกหน้าที่กันชัดเจนแล้วโค้ดจะเป็นระเบียบ** ถ้าร้านย้ายไปใช้ฐานข้อมูลใหม่ ก็แก้แค่ Model ส่วน Controller กับ View ไม่ต้องรู้เรื่องเลย',
          },
          {
            en: 'It’s like a waiter who never walks into the storeroom: they just pass the order on.',
            th: 'เหมือนพนักงานเสิร์ฟที่ไม่ต้องเดินเข้าคลังเอง แค่ส่งออเดอร์ต่อไปให้คนที่รู้ว่าของอยู่ตรงไหน',
          },
        ],
      },
      {
        id: 'l1-get',
        q: { en: 'What does GET /products/5 mean?', th: 'GET /products/5 หมายความว่าอะไร?' },
        a: [
          {
            en: '**GET means “please give me something”** and /products/5 is the address of what you want: product number 5.',
            th: '**GET แปลว่า “ขอดูข้อมูลหน่อย”** ส่วน /products/5 คือที่อยู่ของสิ่งที่ต้องการ คือสินค้าเบอร์ 5',
          },
          {
            en: 'The browser sends this when you open a product page. GET requests only read; they don’t change anything.',
            th: 'เบราว์เซอร์จะส่งคำขอนี้เมื่อเราเปิดหน้าสินค้า คำขอแบบ GET อ่านข้อมูลอย่างเดียว ไม่เปลี่ยนแปลงอะไร',
          },
        ],
      },
      {
        id: 'l1-sql',
        q: { en: 'What is SQL?', th: 'SQL คืออะไร?' },
        a: [
          {
            en: '**SQL is the language used to ask a database for data.** SELECT * FROM products WHERE id = 5 means “give me everything about product 5”.',
            th: '**SQL คือภาษาที่ใช้ถามข้อมูลจากฐานข้อมูล** SELECT * FROM products WHERE id = 5 แปลว่า “ขอข้อมูลทั้งหมดของสินค้าเบอร์ 5”',
          },
          {
            en: 'Only the Model writes SQL, which is another reason the Controller leaves data work to it.',
            th: 'มีแค่ Model ที่เขียน SQL นี่เป็นอีกเหตุผลที่ Controller ปล่อยเรื่องข้อมูลให้ Model ทำ',
          },
        ],
      },
      {
        id: 'l1-view',
        q: { en: 'What does the View do?', th: 'View ทำหน้าที่อะไร?' },
        a: [
          {
            en: '**The View turns data into a page.** It takes the product the Model found and fills it into an HTML template: name, price, picture.',
            th: '**View เปลี่ยนข้อมูลให้เป็นหน้าเว็บ** มันเอาข้อมูลสินค้าที่ Model หามาได้ไปใส่ในแม่แบบ HTML เช่น ชื่อ ราคา รูป',
          },
          {
            en: 'Like plating a dish: the food is ready, the View makes it look right before it goes out.',
            th: 'เหมือนการจัดจาน อาหารพร้อมแล้ว View ทำให้มันดูดีก่อนเสิร์ฟ',
          },
        ],
      },
    ],
  },

  level2: {
    intro: [
      {
        en: '**This time the browser sends data.** Placing an order uses POST, and the Model has to save something new.',
        th: '**รอบนี้เบราว์เซอร์ส่งข้อมูลไปด้วย** การสั่งซื้อใช้ POST และ Model ต้องบันทึกข้อมูลใหม่',
      },
      {
        en: 'Watch for the redirect at the end — it’s a small trick that prevents double orders.',
        th: 'สังเกตการ redirect ตอนท้าย มันเป็นเทคนิคเล็กๆ ที่กันไม่ให้สั่งซ้ำ',
      },
    ],
    questions: [
      {
        id: 'l2-post',
        q: { en: 'What is the difference between GET and POST?', th: 'GET กับ POST ต่างกันยังไง?' },
        a: [
          {
            en: '**GET asks to see something; POST sends something to be saved or done.** Viewing a product is GET, placing an order is POST.',
            th: '**GET คือขอดูข้อมูล ส่วน POST คือส่งข้อมูลไปให้บันทึกหรือทำอะไรบางอย่าง** ดูสินค้าใช้ GET ส่วนสั่งซื้อใช้ POST',
          },
          {
            en: 'A POST carries data in its body — here, which product and how many.',
            th: 'คำขอแบบ POST จะแนบข้อมูลไปด้วย ในด่านนี้คือสินค้าอะไรและจำนวนเท่าไหร่',
          },
        ],
      },
      {
        id: 'l2-redirect',
        q: { en: 'Why redirect to a thank-you page?', th: 'ทำไมต้อง redirect ไปหน้าขอบคุณ?' },
        a: [
          {
            en: '**So refreshing the page doesn’t place the order twice.** After saving, the server tells the browser “now go to /thank-you” with a plain GET.',
            th: '**เพื่อให้กดรีเฟรชแล้วไม่สั่งซื้อซ้ำ** หลังบันทึกเสร็จ เซิร์ฟเวอร์บอกเบราว์เซอร์ว่า “ไปที่ /thank-you” ด้วย GET ธรรมดา',
          },
          {
            en: 'Refreshing a thank-you page is harmless. This pattern is called Post/Redirect/Get.',
            th: 'รีเฟรชหน้าขอบคุณกี่ครั้งก็ไม่เป็นไร รูปแบบนี้เรียกว่า Post/Redirect/Get',
          },
        ],
      },
      {
        id: 'l2-insert',
        q: { en: 'What does INSERT do?', th: 'INSERT ทำอะไร?' },
        a: [
          {
            en: '**INSERT is the SQL word for “add a new row”.** The Model uses it to add the order to the orders table.',
            th: '**INSERT คือคำสั่ง SQL สำหรับ “เพิ่มข้อมูลแถวใหม่”** Model ใช้มันเพิ่มออเดอร์ลงในตาราง orders',
          },
          {
            en: 'Writing is usually slower than reading, which matters later when many people buy at once.',
            th: 'การเขียนข้อมูลมักช้ากว่าการอ่าน เรื่องนี้จะสำคัญตอนหลังเมื่อมีคนซื้อพร้อมกันเยอะๆ',
          },
        ],
      },
      {
        id: 'l2-mvc',
        q: { en: 'Does MVC work the same way for orders?', th: 'สั่งซื้อก็ใช้ MVC แบบเดียวกันไหม?' },
        a: [
          {
            en: '**Yes, the same three jobs.** The Controller checks the order, the Model saves it, and the View (here, the thank-you page) shows the result.',
            th: '**ใช่ ยังเป็น 3 หน้าที่เดิม** Controller ตรวจออเดอร์ Model บันทึก และ View (ในด่านนี้คือหน้าขอบคุณ) แสดงผล',
          },
        ],
      },
    ],
  },

  level3: {
    intro: [
      {
        en: '**What if the thing you ask for doesn’t exist?** Type a product id and watch the request take a different path.',
        th: '**ถ้าสิ่งที่ขอไม่มีอยู่จริงล่ะ?** ลองพิมพ์เลขสินค้าแล้วดูว่าคำขอเปลี่ยนเส้นทางยังไง',
      },
    ],
    questions: [
      {
        id: 'l3-404',
        q: { en: 'What does 404 mean?', th: '404 หมายความว่าอะไร?' },
        a: [
          {
            en: '**404 is the status code for “Not Found”.** The server is working fine; it just has nothing at that address.',
            th: '**404 คือรหัสสถานะที่แปลว่า “หาไม่เจอ”** เซิร์ฟเวอร์ยังทำงานปกติ แค่ไม่มีอะไรอยู่ที่ที่อยู่นั้น',
          },
          {
            en: 'Other codes you may see: 200 means OK, and 500 means something broke inside the server.',
            th: 'รหัสอื่นที่อาจเจอ เช่น 200 แปลว่าสำเร็จ และ 500 แปลว่ามีอะไรพังข้างในเซิร์ฟเวอร์',
          },
        ],
      },
      {
        id: 'l3-who',
        q: { en: 'Who decides that a product is missing?', th: 'ใครเป็นคนตัดสินว่าไม่มีสินค้านี้?' },
        a: [
          {
            en: '**The Model asks the database and gets nothing back.** The Controller sees the empty answer and picks the “not found” View instead of the product View.',
            th: '**Model ถามฐานข้อมูลแล้วไม่ได้อะไรกลับมา** Controller เห็นคำตอบว่างเลยเลือกใช้ View หน้า “หาไม่เจอ” แทนหน้าสินค้า',
          },
        ],
      },
      {
        id: 'l3-branch',
        q: { en: 'Why does the same code give two different pages?', th: 'ทำไมโค้ดเดียวกันให้ผลออกมาสองหน้า?' },
        a: [
          {
            en: '**Because of one if statement.** if (!product) return 404 — the code checks the answer and chooses a path.',
            th: '**เพราะมีคำสั่ง if หนึ่งบรรทัด** if (!product) return 404 โค้ดจะเช็กคำตอบแล้วเลือกทางเดิน',
          },
          {
            en: 'Most of a website’s code is decisions like this: what to do when things go right, and when they don’t.',
            th: 'โค้ดของเว็บส่วนใหญ่เป็นการตัดสินใจแบบนี้ ว่าจะทำอะไรเมื่อทุกอย่างปกติ และเมื่อมีอะไรผิดพลาด',
          },
        ],
      },
    ],
  },

  level4: {
    intro: [
      {
        en: '**Now zoom out.** Every dot on the lines is about 10 requests. Push the traffic up and find the point where one server gives up.',
        th: '**ทีนี้ลองมองภาพใหญ่** จุดแต่ละจุดบนเส้นคือคำขอประมาณ 10 อัน ลองเพิ่มจำนวนคนเข้าแล้วหาจุดที่เซิร์ฟเวอร์เครื่องเดียวรับไม่ไหว',
      },
    ],
    questions: [
      {
        id: 'l4-queue',
        q: { en: 'What is the queue bar on the server?', th: 'แถบคิวบนเซิร์ฟเวอร์คืออะไร?' },
        a: [
          {
            en: '**It shows requests waiting their turn.** The server works on 10 at a time; everyone else lines up, up to 40.',
            th: '**มันแสดงคำขอที่รอคิวอยู่** เซิร์ฟเวอร์ทำได้ทีละ 10 อัน ที่เหลือต้องต่อแถวรอ ได้สูงสุด 40 อัน',
          },
          {
            en: 'When the line is full, new visitors are turned away with an error.',
            th: 'ถ้าแถวเต็ม คนที่มาใหม่จะถูกปฏิเสธและได้ error',
          },
        ],
      },
      {
        id: 'l4-limit',
        q: { en: 'How many requests can one server handle?', th: 'เซิร์ฟเวอร์เครื่องเดียวรับได้กี่คำขอ?' },
        a: [
          {
            en: '**About 300 per second here.** Each request keeps a worker busy for about 30 ms, and there are 10 workers: 10 × (1000 ÷ 30) ≈ 300.',
            th: '**ประมาณ 300 คำขอต่อวินาทีในเกมนี้** แต่ละคำขอใช้เวลาประมาณ 30 มิลลิวินาที และทำพร้อมกันได้ 10 อัน: 10 × (1000 ÷ 30) ≈ 300',
          },
          {
            en: 'Above that, requests arrive faster than they finish, so the queue can only grow.',
            th: 'ถ้าเกินนั้น คำขอจะเข้ามาเร็วกว่าที่ทำเสร็จ คิวก็มีแต่จะยาวขึ้น',
          },
        ],
      },
      {
        id: 'l4-crash',
        q: { en: 'Why did the server crash instead of just being slow?', th: 'ทำไมเซิร์ฟเวอร์ล่มไปเลย ไม่ใช่แค่ช้า?' },
        a: [
          {
            en: '**Overloaded machines run out of memory and threads.** Here, a queue that stays full for 3 seconds makes the server crash.',
            th: '**เครื่องที่รับงานเกินจะหน่วยความจำและเธรดหมด** ในเกมนี้ถ้าคิวเต็มติดกัน 3 วินาที เซิร์ฟเวอร์จะล่ม',
          },
          {
            en: 'While it restarts (5 seconds) every request fails — that’s what “the site is down” looks like.',
            th: 'ระหว่างรีสตาร์ต (5 วินาที) ทุกคำขอจะล้มเหลว นี่แหละคือสิ่งที่เรียกว่า “เว็บล่ม”',
          },
        ],
      },
      {
        id: 'l4-timeout',
        q: { en: 'What is a timeout?', th: 'Timeout คืออะไร?' },
        a: [
          {
            en: '**A timeout is giving up after waiting too long.** Visitors here wait at most 5 seconds; after that the request counts as failed.',
            th: '**Timeout คือการเลิกรอเมื่อรอนานเกินไป** ในเกมนี้คนเข้าเว็บรอได้ไม่เกิน 5 วินาที ถ้าเกินจะนับว่าล้มเหลว',
          },
        ],
      },
    ],
  },

  level5: {
    intro: [
      {
        en: '**600 requests per second is twice what one server can do.** Add servers — and something that shares the work between them.',
        th: '**600 คำขอต่อวินาทีมากกว่าที่เซิร์ฟเวอร์เครื่องเดียวรับได้ถึงสองเท่า** ลองเพิ่มเซิร์ฟเวอร์ และเพิ่มตัวที่ช่วยแบ่งงานให้แต่ละเครื่อง',
      },
    ],
    questions: [
      {
        id: 'l5-connect',
        q: { en: 'How do I connect the parts?', th: 'ต่อชิ้นส่วนยังไง?' },
        a: [
          {
            en: '**Drag from the dot on the right side of a part to another part.** Lines always go left to right: Users → Load Balancer → Servers → Database.',
            th: '**ลากจากจุดด้านขวาของชิ้นส่วนไปยังอีกชิ้น** เส้นจะไปจากซ้ายไปขวาเสมอ: Users → Load Balancer → Servers → Database',
          },
          {
            en: 'To remove a line, click it and press Delete.',
            th: 'ถ้าจะลบเส้น ให้คลิกที่เส้นแล้วกด Delete',
          },
        ],
      },
      {
        id: 'l5-howmany',
        q: { en: 'How many servers do I need?', th: 'ต้องใช้เซิร์ฟเวอร์กี่เครื่อง?' },
        a: [
          {
            en: '**Each server handles about 300 per second, so 600 needs at least 2.** Add a third for breathing room — traffic is never perfectly even.',
            th: '**เซิร์ฟเวอร์หนึ่งเครื่องรับได้ประมาณ 300 ต่อวินาที 600 จึงต้องมีอย่างน้อย 2 เครื่อง** เพิ่มเครื่องที่ 3 ไว้เผื่อ เพราะคนเข้าไม่เคยสม่ำเสมอพอดีเป๊ะ',
          },
        ],
      },
      {
        id: 'l5-scale',
        q: { en: 'Why not just buy one bigger server?', th: 'ทำไมไม่ซื้อเซิร์ฟเวอร์เครื่องใหญ่เครื่องเดียว?' },
        a: [
          {
            en: '**Bigger machines get expensive fast and still have a limit.** Adding more ordinary machines (scaling out) can keep growing.',
            th: '**เครื่องใหญ่ยิ่งแพงขึ้นเร็วมาก และสุดท้ายก็ยังมีขีดจำกัด** การเพิ่มเครื่องธรรมดาหลายๆ เครื่อง (scaling out) ขยายต่อได้เรื่อยๆ',
          },
          {
            en: 'Several servers also means one can crash while the others keep the site running.',
            th: 'มีหลายเครื่องยังดีตรงที่ถ้าเครื่องหนึ่งล่ม เครื่องอื่นก็ยังทำให้เว็บใช้งานได้',
          },
        ],
      },
      {
        id: 'l5-lb',
        q: { en: 'What is a Load Balancer?', th: 'Load Balancer คืออะไร?' },
        a: GENERAL.find((x) => x.id === 'g-lb')!.a,
      },
    ],
  },

  level6: {
    intro: [
      {
        en: '**You know the trick: add servers!** But this time watch the database closely — which part turns red first?',
        th: '**คุณรู้วิธีแล้ว: เพิ่มเซิร์ฟเวอร์!** แต่รอบนี้ลองจับตาดูฐานข้อมูลดีๆ ชิ้นไหนเป็นสีแดงก่อน?',
      },
    ],
    questions: [
      {
        id: 'l6-red',
        q: { en: 'Why is the database red?', th: 'ทำไมฐานข้อมูลเป็นสีแดง?' },
        a: [
          {
            en: '**The database is your bottleneck.** All servers send their questions to the same database, and it can only work on 10 at a time.',
            th: '**ฐานข้อมูลคือคอขวดของระบบ** เซิร์ฟเวอร์ทุกเครื่องส่งคำถามไปที่ฐานข้อมูลตัวเดียวกัน และมันทำได้ทีละ 10 อันเท่านั้น',
          },
          {
            en: 'More servers just send more work to the same place. Most visitors ask for the same product pages — what if you kept those answers handy?',
            th: 'เพิ่มเซิร์ฟเวอร์ก็แค่ส่งงานไปที่เดิมมากขึ้น คนส่วนใหญ่เปิดดูหน้าสินค้าเดิมๆ ถ้าเราจดคำตอบพวกนั้นไว้ใกล้มือล่ะ?',
          },
        ],
      },
      {
        id: 'l6-bottleneck',
        q: { en: 'What is a bottleneck?', th: 'คอขวด (bottleneck) คืออะไร?' },
        a: [
          {
            en: '**The slowest shared part that everything has to squeeze through.** A system can never be faster than its bottleneck.',
            th: '**คือชิ้นที่ช้าที่สุดที่ทุกอย่างต้องผ่าน** ระบบจะเร็วกว่าคอขวดของมันไม่ได้เลย',
          },
          {
            en: 'Fixing anything else doesn’t help until you widen the bottleneck.',
            th: 'แก้ส่วนอื่นยังไงก็ไม่ช่วย จนกว่าจะขยายคอขวดนั้น',
          },
        ],
      },
      {
        id: 'l6-cache',
        q: { en: 'What does a Cache do?', th: 'Cache ทำหน้าที่อะไร?' },
        a: GENERAL.find((x) => x.id === 'g-cache')!.a,
      },
      {
        id: 'l6-orders',
        q: { en: 'Why do orders skip the Cache?', th: 'ทำไมออเดอร์ไม่ผ่าน Cache?' },
        a: [
          {
            en: '**A new order has no remembered answer — it has to be saved.** So writes always go to the database.',
            th: '**ออเดอร์ใหม่ไม่มีคำตอบที่จดไว้ มันต้องถูกบันทึกจริง** การเขียนข้อมูลจึงต้องไปที่ฐานข้อมูลเสมอ',
          },
          {
            en: 'That’s why a Cache helps most when visitors mostly read, like browsing products.',
            th: 'Cache จึงช่วยได้มากที่สุดเมื่อคนส่วนใหญ่แค่อ่าน เช่น เลื่อนดูสินค้า',
          },
        ],
      },
    ],
  },

  level7: {
    intro: [
      {
        en: '**A flash sale is coming at second 10.** Traffic jumps from 400 to 2,000 per second for 15 seconds, and parts cost money. Plan before the rush.',
        th: '**แฟลชเซลจะเริ่มที่วินาทีที่ 10** คนเข้าจะพุ่งจาก 400 เป็น 2,000 ต่อวินาทีนาน 15 วินาที และชิ้นส่วนมีราคา วางแผนให้ดีก่อนคนแห่มา',
      },
    ],
    questions: [
      {
        id: 'l7-peak',
        q: { en: 'Why plan for the busiest second?', th: 'ทำไมต้องเตรียมรับวินาทีที่คนเยอะที่สุด?' },
        a: [
          {
            en: '**Because everyone arrives at once.** A system that copes with the average still crashes at the peak.',
            th: '**เพราะทุกคนเข้ามาพร้อมกัน** ระบบที่รับคนเข้าเฉลี่ยได้ ก็ยังล่มได้ตอนพีค',
          },
          {
            en: 'That’s why ticket and sale websites so often go down right when the sale opens.',
            th: 'นี่คือเหตุผลที่เว็บขายตั๋วหรือเว็บลดราคามักล่มตอนเปิดขายพอดี',
          },
        ],
      },
      {
        id: 'l7-budget',
        q: { en: 'How do I stay within the budget?', th: 'จะใช้เงินไม่ให้เกินงบยังไง?' },
        a: [
          {
            en: '**Use both tools, but not too much of either.** Servers handle the peak; a bigger Cache keeps reads away from the database.',
            th: '**ใช้ทั้งสองอย่าง แต่อย่าใช้อย่างใดอย่างหนึ่งเยอะเกินไป** เซิร์ฟเวอร์ช่วยรับช่วงพีค ส่วน Cache ขนาดใหญ่ช่วยกันการอ่านไม่ให้ไปถึงฐานข้อมูล',
          },
          {
            en: 'The cost counter under the map turns red if you go over.',
            th: 'ตัวนับค่าใช้จ่ายใต้แผนผังจะเป็นสีแดงถ้าใช้เกินงบ',
          },
        ],
      },
      {
        id: 'l7-writes',
        q: { en: 'Why does the database still struggle with a Cache?', th: 'มี Cache แล้วทำไมฐานข้อมูลยังหนักอยู่?' },
        a: [
          {
            en: '**15% of requests are orders, and they always reach the database.** Every read the Cache misses goes there too.',
            th: '**15% ของคำขอคือการสั่งซื้อ ซึ่งต้องไปถึงฐานข้อมูลเสมอ** การอ่านที่ Cache ไม่มีคำตอบก็ต้องไปที่นั่นด้วย',
          },
          {
            en: 'A larger Cache misses less often, which leaves more room for the orders.',
            th: 'Cache ที่ใหญ่ขึ้นจะพลาดน้อยลง ฐานข้อมูลก็มีที่ว่างรับออเดอร์มากขึ้น',
          },
        ],
      },
    ],
  },

  sandbox: {
    intro: [
      {
        en: '**Free play.** Drag parts onto the map, connect them left to right, click a part to change its settings, then press Run.',
        th: '**เล่นอิสระ** ลากชิ้นส่วนมาวาง ต่อเส้นจากซ้ายไปขวา คลิกที่ชิ้นส่วนเพื่อปรับค่า แล้วกดเริ่ม',
      },
      {
        en: 'Double-click a server to look inside it.',
        th: 'ดับเบิลคลิกที่เซิร์ฟเวอร์เพื่อดูข้างใน',
      },
    ],
    questions: [
      {
        id: 'sb-ideas',
        q: { en: 'What can I try here?', th: 'ลองทำอะไรได้บ้าง?' },
        a: [
          {
            en: '**Try to break things on purpose.** Remove the Cache and switch traffic to “Sudden spikes”, or give the database a tiny queue.',
            th: '**ลองทำให้มันพังดูโดยตั้งใจ** เช่น เอา Cache ออกแล้วเปลี่ยนรูปแบบคนเข้าเป็น “พุ่งกะทันหัน” หรือตั้งคิวของฐานข้อมูลให้เล็กมากๆ',
          },
          {
            en: 'Then fix it with as few parts as you can.',
            th: 'แล้วลองแก้โดยใช้ชิ้นส่วนให้น้อยที่สุด',
          },
        ],
      },
      {
        id: 'sb-settings',
        q: { en: 'What do the settings mean?', th: 'ค่าที่ปรับได้แต่ละอันหมายถึงอะไร?' },
        a: [
          {
            en: '**“Works on at once”** is how many requests a part handles together. **“Time per request”** is how long each takes. **“Queue size”** is how many may wait.',
            th: '**“ทำพร้อมกันได้”** คือจำนวนคำขอที่ทำพร้อมกัน **“เวลาต่อคำขอ”** คือแต่ละคำขอใช้เวลานานแค่ไหน **“ขนาดคิว”** คือให้รอได้กี่อัน',
          },
          {
            en: 'Capacity per second ≈ works on at once × 1000 ÷ time per request.',
            th: 'ความจุต่อวินาที ≈ จำนวนที่ทำพร้อมกัน × 1000 ÷ เวลาต่อคำขอ',
          },
        ],
      },
      {
        id: 'sb-patterns',
        q: { en: 'What are the traffic patterns?', th: 'รูปแบบคนเข้ามีแบบไหนบ้าง?' },
        a: [
          {
            en: '**Steady** keeps the same number every second, **Slowly growing** climbs over time, and **Sudden spikes** jumps up like a flash sale.',
            th: '**คงที่** คนเข้าเท่าเดิมทุกวินาที **ค่อยๆ เพิ่ม** จะสูงขึ้นเรื่อยๆ ตามเวลา และ **พุ่งกะทันหัน** จะกระโดดขึ้นเหมือนตอนแฟลชเซล',
          },
        ],
      },
      {
        id: 'sb-delete',
        q: { en: 'How do I remove a part or a line?', th: 'ลบชิ้นส่วนหรือเส้นยังไง?' },
        a: [
          {
            en: '**Click it, then press Delete** (or Backspace). For parts you can also use the Remove button in the settings panel.',
            th: '**คลิกที่มันแล้วกด Delete** (หรือ Backspace) ถ้าเป็นชิ้นส่วนจะกดปุ่ม “ลบชิ้นนี้” ในแผงตั้งค่าก็ได้',
          },
        ],
      },
    ],
  },
};

export function coachTopic(topic: CoachTopic): CoachTopicData {
  return TOPICS[topic];
}

export const ALL_TOPICS = Object.keys(TOPICS) as CoachTopic[];
