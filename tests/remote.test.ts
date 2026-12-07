/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as D from '../data/wateenData';
import { applySnapshot, useCatalog } from '../data/remote';
import { bookingTotals } from '../utils/pricing';
import { searchItems } from '../utils/search';
import { money } from '../utils/format';

const nServices = D.SERVICES.length;
const nCities = D.CITIES.length;

test('تعديل سعر وإضافة خدمة وإخفاء أخرى من Firestore', () => {
  applySnapshot(
    {
      services: [
        { id: 'doc-gp', price: 150000, order: 2 }, // حقول جزئية تُدمج مع الافتراضي
        { id: 'doc-new', cat: 'doctor', name: 'استشارة قلبية', price: '250,000', includes: 'تخطيط قلب\nقياس ضغط', order: 1 },
        { id: 'doc-peds', hidden: true },
        { id: 'broken', name: 'بدون تصنيف', price: 5 }, // يُتجاهل
      ],
      app: { pricing: { EXPRESS_FEE: 40000 }, currency: { symbol: 'IQD' }, contact: { phone: '07701234567' } },
    },
    'live',
  );
  assert.deepEqual(D.SERVICES.map((s) => s.id), ['doc-new', 'doc-gp']);
  assert.equal(D.ITEMS_BY_ID['doc-gp'].price, 150000);
  assert.equal(D.ITEMS_BY_ID['doc-gp'].name, 'زيارة طبيب عام');
  assert.deepEqual((D.ITEMS_BY_ID['doc-new'] as { includes: string[] }).includes, ['تخطيط قلب', 'قياس ضغط']);
  assert.equal(D.ITEMS_BY_ID['doc-peds'], undefined);
  assert.ok(D.ITEMS_BY_ID['lab-cbc'], 'التحاليل تبقى افتراضية');
  assert.equal(D.PRICING.EXPRESS_FEE, 40000);
  assert.equal(D.PRICING.LAB_COLLECTION_FEE, 28000);
  assert.equal(D.CONTACT.phone, '07701234567');
  assert.equal(money(150000), '150,000 IQD');
  assert.equal(bookingTotals(['doc-gp'], { express: true, coupon: null }).total, 190000);
  assert.equal(searchItems('قلبية')[0]?.id, 'doc-new');
  assert.ok(useCatalog.getState().version > 0);
});

test('مدن: المستندات الصالحة فقط، والفارغة تعيد الافتراضي', () => {
  applySnapshot({ cities: [{ name: 'السليمانية', districts: ['سالم', 'بختياري'] }, { name: 'بلا أحياء' }] }, 'live');
  assert.deepEqual(D.CITIES.map((c) => c.name), ['السليمانية']);
  assert.ok(D.CITIES_BY_NAME['السليمانية']);
  applySnapshot({ cities: [] }, 'live');
  assert.equal(D.CITIES.length, nCities);
});

test('لقطة فارغة = البيانات المضمّنة كما هي', () => {
  applySnapshot({}, 'bundled');
  assert.equal(D.SERVICES.length, nServices);
  assert.equal(D.ITEMS_BY_ID['doc-gp'].price, 140000);
  assert.equal(D.PRICING.EXPRESS_FEE, 35000);
  assert.equal(money(1000), '1,000 د.ع');
  assert.deepEqual(D.CATEGORY_ORDER, ['doctor', 'lab', 'nursing', 'physio', 'radiology']);
});

test('ترتيب التخصصات وإخفاؤها ونصوص المحتوى', () => {
  applySnapshot(
    {
      categories: [
        { id: 'lab', order: 0, label: 'تحاليل' },
        { id: 'doctor', order: 1 },
        { id: 'radiology', hidden: true },
      ],
      content: { TERMS: ['شرط واحد'] },
      texts: { appName: 'وتين العراق' },
    },
    'live',
  );
  assert.deepEqual(D.CATEGORY_ORDER, ['lab', 'doctor', 'nursing', 'physio']);
  assert.equal(D.CATEGORIES.lab.label, 'تحاليل');
  assert.deepEqual(D.TERMS, ['شرط واحد']);
  assert.equal(useCatalog.getState().appName, 'وتين العراق');
  applySnapshot({}, 'bundled');
});

test('الأطباء من لوحة الإدارة: إضافة فورية وتنقية القيم الناقصة', () => {
  applySnapshot(
    {
      content: {
        TEAM: [
          { id: 'pr-sara', name: 'د. سارة علي', role: 'أخصائية أطفال', category: 'doctor', gender: 'f', rating: '4.8', image: 'data:image/png;base64,AA' },
          { name: 'د. أحمد', rating: 'ممتاز', visits: -3, category: 'unknown' }, // قيم غير صالحة تُصحَّح
          { role: 'بلا اسم' }, // يُتجاهل
          'نص عشوائي',
        ],
      },
    },
    'live',
  );
  assert.deepEqual(D.TEAM.map((p) => p.name), ['د. سارة علي', 'د. أحمد']);
  assert.equal(D.TEAM[0].rating, 4.8);
  assert.equal(D.TEAM[0].gender, 'f');
  assert.equal(D.TEAM[1].rating, 0);
  assert.equal(D.TEAM[1].visits, 0);
  assert.equal(D.TEAM[1].category, 'doctor');
  assert.equal(typeof D.TEAM[1].license, 'string');
  // قائمة كلها تالفة تعيد الافتراضي بدل إفراغ القسم
  applySnapshot({ content: { TEAM: [{ role: 'x' }] } }, 'live');
  assert.equal(D.TEAM[0].id, 'pr-marwan');
  applySnapshot({}, 'bundled');
});
