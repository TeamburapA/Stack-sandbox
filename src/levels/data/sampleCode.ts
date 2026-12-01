import type { CodeLine } from '../../mvc/types';

/**
 * One small Express-style shop app shared by every MVC level, so the player
 * keeps seeing the same codebase. Line indexes are referenced by levels.
 */
export const SAMPLE_CODE: CodeLine[] = [
  /* 0 */ { code: '// routes.js' },
  /* 1 */ { code: "app.get('/products/:id', ProductController.show);", comment: { en: 'open a product page', th: 'เปิดหน้าสินค้า' } },
  /* 2 */ { code: "app.post('/orders', OrderController.create);", comment: { en: 'place an order', th: 'สั่งซื้อ' } },
  /* 3 */ { code: "app.get('/orders/:id/success', OrderController.success);", comment: { en: 'thank-you page', th: 'หน้าขอบคุณ' } },
  /* 4 */ { code: '' },
  /* 5 */ { code: '// controllers/ProductController.js' },
  /* 6 */ { code: 'async function show(req, res) {', comment: { en: 'Controller receives the request', th: 'Controller รับคำขอ' } },
  /* 7 */ { code: '  const product = await Product.findById(req.params.id);', comment: { en: 'ask the Model for data', th: 'ขอข้อมูลจาก Model' } },
  /* 8 */ { code: "  if (!product) return res.status(404).render('notFound');", comment: { en: 'nothing found → 404 page', th: 'ไม่เจอ → หน้า 404' } },
  /* 9 */ { code: "  res.render('product', { product });", comment: { en: 'hand the data to the View', th: 'ส่งข้อมูลให้ View' } },
  /* 10 */ { code: '}' },
  /* 11 */ { code: '' },
  /* 12 */ { code: '// controllers/OrderController.js' },
  /* 13 */ { code: 'async function create(req, res) {', comment: { en: 'Controller receives the form', th: 'Controller รับข้อมูลจากฟอร์ม' } },
  /* 14 */ { code: '  const order = await Order.create(req.body);', comment: { en: 'ask the Model to save it', th: 'ให้ Model บันทึกข้อมูล' } },
  /* 15 */ { code: '  res.redirect(`/orders/${order.id}/success`);', comment: { en: 'send the browser elsewhere', th: 'บอกเบราว์เซอร์ให้ไปหน้าอื่น' } },
  /* 16 */ { code: '}' },
  /* 17 */ { code: 'async function success(req, res) {' },
  /* 18 */ { code: '  const order = await Order.findById(req.params.id);' },
  /* 19 */ { code: "  res.render('orderSuccess', { order });" },
  /* 20 */ { code: '}' },
  /* 21 */ { code: '' },
  /* 22 */ { code: '// models/Product.js and models/Order.js' },
  /* 23 */ { code: "Product.findById = (id) => db.query('SELECT * FROM products WHERE id = ?', [id]);", comment: { en: 'only the Model talks to the database', th: 'มีแค่ Model ที่คุยกับฐานข้อมูล' } },
  /* 24 */ { code: "Order.create = (data) => db.query('INSERT INTO orders (product_id, qty) VALUES (?, ?)', [data.productId, data.qty]);" },
  /* 25 */ { code: "Order.findById = (id) => db.query('SELECT * FROM orders WHERE id = ?', [id]);" },
  /* 26 */ { code: '' },
  /* 27 */ { code: '<!-- views/product.html -->' },
  /* 28 */ { code: '<h1>{{ product.name }}</h1>  <p>{{ product.price }}</p>', comment: { en: 'View fills in the blanks', th: 'View เติมข้อมูลลงในแม่แบบ' } },
  /* 29 */ { code: '<!-- views/notFound.html -->' },
  /* 30 */ { code: '<h1>Sorry, we could not find that product</h1>' },
];
