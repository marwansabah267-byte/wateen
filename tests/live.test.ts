import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sanitizeLive } from '../data/liveSanitize';
import { ARTICLES, FAQ } from '../data/nabd';

test('المحتوى الفارغ أو التالف يعود للمحتوى المضمَّن', () => {
  for (const input of [undefined, null, 'x', [], { faq: 'bad', articles: {} }]) {
    const r = sanitizeLive(input);
    assert.equal(r.faq, FAQ);
    assert.equal(r.articles, ARTICLES);
    assert.equal(r.contact.androidUrl, '');
  }
});

test('بيانات التواصل: روابط https فقط وقيم نصية', () => {
  const r = sanitizeLive({ contact: { phone: ' 0770 ', androidUrl: 'javascript:alert(1)', iosUrl: 'https://apps.apple.com/x', areas: ['بغداد', 5, ''], hours: '' } });
  assert.equal(r.contact.phone, '0770');
  assert.equal(r.contact.androidUrl, '');
  assert.equal(r.contact.iosUrl, 'https://apps.apple.com/x');
  assert.deepEqual(r.contact.areas, ['بغداد']);
  assert.ok(r.contact.hours.length > 0);
});

test('المقالات: المخفية والمعرّف الخاطئ تُستبعد، والصورة غير المعروفة تُستبدل، والترتيب بالأحدث', () => {
  const r = sanitizeLive({
    articles: [
      { slug: 'old-one', title: 'قديم', body: ['أ'], date: '2025-01-01', image: 'family' },
      { slug: 'new-one', title: 'جديد', body: 'سطر\n\nسطر ثانٍ', date: '2026-05-01', image: 'http://evil' },
      { slug: 'hidden', title: 'مخفي', body: ['أ'], hidden: true },
      { slug: 'Bad Slug', title: 'x', body: ['أ'] },
      { slug: 'no-body', title: 'x', body: [] },
    ],
    faq: [{ q: 'س', a: 'ج' }, { q: '', a: 'x' }],
  });
  assert.deepEqual(r.articles.map((a) => a.slug), ['new-one', 'old-one']);
  assert.deepEqual(r.articles[0].body, ['سطر', 'سطر ثانٍ']);
  assert.equal(r.articles[0].image, 'care');
  assert.deepEqual(r.faq, [{ q: 'س', a: 'ج' }]);
});
