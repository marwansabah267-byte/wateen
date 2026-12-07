// اختبار لوحة إدارة نبض+ في متصفح حقيقي مع Firebase وخادم وهميين: node tests/panel.test.cjs
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const S = __dirname, ROOT = path.join(__dirname, '..'), html = fs.readFileSync(path.join(ROOT, 'public/index.html'), 'utf8');
const now = new Date().toISOString();
const server = {
  orders: [
    { id: 'NB-AAAAAA', deviceId: 'd', phone: '9647701234567', phoneVerified: false, service: 'nursing', items: ['إعطاء الحقن العضلية والوريدية في المنزل'],
      patientName: '<img src=x onerror="window.__xss=1">', lat: 33.31, lng: 44.36, area: 'بغداد، المنصور', addressDesc: 'قرب الجامع', notes: null,
      preferredGender: 'f', status: 'new', adminNote: null, createdAt: now, updatedAt: now },
  ],
  users: [{ phone: '9647701234567', name: 'حسن', verified: false, ordersCount: 1, firstSeen: now, lastSeen: now }],
  applications: [{ id: 'JN-BBBBBB', deviceId: 'd', fullName: 'زينب علي حسن', gender: 'f', birthYear: 1995, phone: '9647809998888', email: null, governorate: 'بغداد',
    area: 'الكرادة', specialty: 'ممرض / ممرضة', degree: 'بكالوريوس', institution: 'كلية التمريض', graduationYear: 2017, licenseNo: 'A123', experienceYears: 6,
    workplace: null, availability: ['صباحاً'], hasTransport: true, cvUrl: 'javascript:alert(1)', about: null, status: 'new', adminNote: null, createdAt: now }],
  messages: [{ id: 'MS-1', deviceId: 'd', name: 'سارة', phone: '9647712223333', message: 'استفسار عن الأسعار', createdAt: now }],
  otp: false,
};
const posted = [];
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1200, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  p.on('dialog', d => d.accept());
  await p.route('https://www.gstatic.com/**', r => { const f = r.request().url().match(/firebase-(app|auth|firestore)\.js/)[1];
    r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(path.join(S, 'stubs', { app: 'app.js', auth: 'auth.js', firestore: 'fs.js' }[f])) }); });
  await p.route('https://nabd.test/', r => r.fulfill({ contentType: 'text/html', body: html }));
  await p.route('https://nabd.test/nabd-defaults.json', r => r.fulfill({ contentType: 'application/json', body: fs.readFileSync(path.join(ROOT, 'public/nabd-defaults.json')) }));
  await p.route('https://nabd-plus.expo.app/api/admin/**', async (r) => {
    const req = r.request(); const auth = req.headers()['authorization'];
    if (auth !== 'Bearer test-id-token') return r.fulfill({ status: 403, contentType: 'application/json', body: '{"message":"غير مصرّح"}' });
    const url = new URL(req.url());
    if (url.pathname === '/api/admin/overview') return r.fulfill({ contentType: 'application/json', body: JSON.stringify(server) });
    const body = JSON.parse(req.postData()); posted.push([url.pathname, body]);
    if (url.pathname === '/api/admin/users') return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ ok: true, deleted: { orders: 1, applications: 0, messages: 0 } }) });
    if (url.pathname === '/api/admin/orders') { const o = { ...server.orders[0], status: body.status, adminNote: body.adminNote }; return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ order: o }) }); }
    const a = { ...server.applications[0], status: body.status, adminNote: body.adminNote }; return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ application: a }) });
  });
  await p.goto('https://nabd.test/'); await p.waitForSelector('#appView:not(.hidden)'); await p.waitForSelector('[data-order]');
  const st = () => p.evaluate(() => JSON.parse(JSON.stringify(window.__store)));
  const ok = (name, cond, extra = '') => { console.log(name + ':', cond ? 'OK' : 'FAIL ' + extra); if (!cond) process.exitCode = 1; };

  // الطلبات: عرض آمن وتحديث الحالة
  ok('stats', (await p.textContent('#stats')).includes('1'));
  ok('no xss in order', !(await p.evaluate(() => window.__xss)) && (await p.textContent('[data-order]')).includes('<img'));
  ok('map link', (await p.getAttribute('[data-order] a[href*="maps.google.com"]', 'href')).includes('33.310000,44.360000'));
  ok('unverified badge', (await p.textContent('[data-order]')).includes('غير مؤكَّد'));
  ok('otp notice', !(await p.isHidden('#apiNotice')));
  await p.selectOption('[data-order] [data-f=status]', 'confirmed'); await p.fill('[data-order] [data-f=note]', 'الموعد الساعة 5'); await p.click('[data-save-order]'); await p.waitForTimeout(150);
  ok('update order', posted[0]?.[0] === '/api/admin/orders' && posted[0][1].status === 'confirmed' && posted[0][1].adminNote === 'الموعد الساعة 5');
  ok('order badge updated', (await p.textContent('[data-order] .badge')).includes('مؤكَّد'));
  await p.fill('#orderSearch', 'غير موجود'); ok('search filters', (await p.$$('[data-order]')).length === 0); await p.fill('#orderSearch', '');

  // المستخدمون ← طلباتهم
  await p.click('[data-tab=users]'); ok('users table', (await p.textContent('#list-users')).includes('0770 123 4567'));
  await p.click('#list-users [data-user]'); await p.waitForSelector('#userDialog[open]');
  ok('user profile', (await p.textContent('#u_body')).includes('قرب الجامع') && !(await p.evaluate(() => window.__xss)));
  const dl = p.waitForEvent('download'); await p.click('#u_export'); const f = await (await dl).path();
  const exp = JSON.parse(fs.readFileSync(f, 'utf8')); ok('user export', exp.orders.length === 1 && exp.user.phone === '9647701234567');
  await p.click('#u_close');
  const dl2 = p.waitForEvent('download'); await p.click('#exportOrders'); const c2 = fs.readFileSync(await (await dl2).path(), 'utf8');
  ok('orders csv', c2.startsWith('\ufeff') && c2.includes('NB-AAAAAA') && c2.includes('"\'<img') === false && c2.split('\r\n').length === 2);
  await p.fill('#userSearch', 'لا أحد'); ok('user search', (await p.textContent('#list-users')).includes('لا نتائج')); await p.fill('#userSearch', '');

  // طلبات الانضمام: رابط غير آمن لا يظهر
  await p.click('[data-tab=applications]');
  ok('unsafe cv hidden', (await p.$('#list-applications a[href^="javascript"]')) === null);
  await p.selectOption('[data-app] [data-f=status]', 'accepted'); await p.click('[data-save-app]'); await p.waitForTimeout(150);
  ok('update application', posted[1]?.[0] === '/api/admin/applications' && posted[1][1].status === 'accepted');

  await p.click('[data-tab=users]'); await p.click('#list-users [data-user]'); await p.click('#u_delete'); await p.waitForTimeout(150);
  ok('delete user', posted.some(([u, b]) => u === '/api/admin/users' && b.phone === '9647701234567' && b.action === 'delete') && (await p.$$('#list-users [data-user]')).length === 0);
  await p.click('[data-tab=messages]'); ok('messages', (await p.textContent('#list-messages')).includes('استفسار عن الأسعار'));

  // المقالات: استيراد ثم تعديل ثم إضافة
  await p.click('[data-tab=articles]'); await p.click('#importArticles'); await p.waitForTimeout(200);
  let s = await st(); ok('import articles', Object.keys(s.articles).length === 3 && s.articles['home-care-benefits-elderly'].body.length > 3);
  await p.click('[data-edit-article="home-lab-tests-guide"]'); await p.check('#a_hidden'); await p.click('#articleSave'); await p.waitForTimeout(150);
  s = await st(); ok('hide article', s.articles['home-lab-tests-guide'].hidden === true && s.articles['home-lab-tests-guide'].title.length > 0);
  await p.click('#addArticle'); await p.fill('#a_slug', 'Bad Slug'); await p.fill('#a_title', 'x'); await p.fill('#a_body', 'y'); await p.click('#articleSave'); await p.waitForTimeout(100);
  ok('slug validation', !Object.keys((await st()).articles).includes('Bad Slug'));
  await p.fill('#a_slug', 'winter-care'); await p.fill('#a_title', 'رعاية الشتاء'); await p.fill('#a_image', 'javascript:x'); await p.fill('#a_body', 'فقرة أولى\n## عنوان\n- نقطة');
  await p.click('#articleSave'); await p.waitForTimeout(100);
  ok('image validation', !(await st()).articles['winter-care']);
  await p.fill('#a_image', 'family'); await p.click('#articleSave'); await p.waitForTimeout(150);
  s = await st(); ok('add article', JSON.stringify(s.articles['winter-care']?.body) === '["فقرة أولى","## عنوان","- نقطة"]' && s.articles['winter-care'].image === 'family');

  // الأسئلة الشائعة: تبدأ بالافتراضية، حذف وإضافة وحفظ
  await p.click('[data-tab=faq]'); const n0 = (await p.$$('#list-faq .faq-row')).length; ok('faq defaults', n0 === 8);
  await p.click('#list-faq .faq-row [data-rm]'); await p.click('#addFaq');
  await p.fill('#list-faq .faq-row:last-child [data-f=q]', 'هل تعملون يوم الجمعة؟'); await p.fill('#list-faq .faq-row:last-child [data-f=a]', 'نعم');
  await p.click('#saveFaq'); await p.waitForTimeout(150);
  s = await st(); ok('faq saved', s.settings.app.faq.length === 8 && s.settings.app.faq[7].q === 'هل تعملون يوم الجمعة؟' && s.settings.app.legacy === 'keep');

  // التواصل: تحقق من الهاتف والروابط، والحفظ يدمج دون حذف الحقول الأخرى
  await p.click('[data-tab=contact]'); ok('contact loaded', (await p.inputValue('#c_phone')) === '07701112222');
  await p.fill('#c_whatsapp', '12345'); await p.click('#saveContact'); await p.waitForTimeout(100);
  s = await st(); ok('phone validation', s.settings.app.contact.whatsapp === undefined);
  await p.fill('#c_whatsapp', '+964 780 111 2233'); await p.fill('#c_androidUrl', 'http://insecure'); await p.click('#saveContact'); await p.waitForTimeout(100);
  ok('url validation', (await st()).settings.app.contact.androidUrl === undefined);
  await p.fill('#c_androidUrl', 'https://play.google.com/store/apps/details?id=health.wateen.app'); await p.fill('#c_areas', 'بغداد\n\nالبصرة\n');
  await p.click('#saveContact'); await p.waitForTimeout(150);
  s = await st(); const c = s.settings.app.contact;
  ok('contact saved', c.whatsapp === '07801112233' && JSON.stringify(c.areas) === '["بغداد","البصرة"]' && c.androidUrl.startsWith('https://') && s.settings.app.faq.length === 8);

  await p.screenshot({ path: '/tmp/nabd-panel.png' });
  ok('no page errors', errs.length === 0, errs.join(' | '));
  await b.close();
})();
