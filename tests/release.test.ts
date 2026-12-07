/// <reference types="node" />
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { PRODUCTION_API_URL, resolveApiBase } from '../utils/apiBase';
import { UPDATE_CHECK_INTERVAL_MS, isBusyRoute, shouldCheck, shouldPromptRestart } from '../utils/updatePolicy';

test('عنوان الخادم: نسخ الإصدار لا تقع في الوضع التجريبي ولا تقبل HTTP', () => {
  assert.equal(resolveApiBase(undefined, 'android', false), PRODUCTION_API_URL);
  assert.equal(resolveApiBase(undefined, 'ios', true), null); // التطوير: وضع محلي
  assert.equal(resolveApiBase('http://evil.test', 'android', false), PRODUCTION_API_URL);
  assert.equal(resolveApiBase('https://staging.example', 'android', false), 'https://staging.example');
  assert.equal(resolveApiBase('same-origin', 'web', false), '');
  assert.equal(resolveApiBase('same-origin', 'android', false), PRODUCTION_API_URL);
});

test('التحديثات: لا اقتراح لإعادة التشغيل أثناء الحجز أو الدفع', () => {
  assert.ok(isBusyRoute('/booking'));
  assert.ok(isBusyRoute('/payment-result'));
  assert.ok(!isBusyRoute('/'));
  assert.ok(!isBusyRoute('/bookings-history'));
  assert.ok(!shouldPromptRestart({ pending: true, dismissed: false, pathname: '/booking' }));
  assert.ok(shouldPromptRestart({ pending: true, dismissed: false, pathname: '/services' }));
  assert.ok(!shouldPromptRestart({ pending: true, dismissed: true, pathname: '/' }));
  assert.ok(!shouldPromptRestart({ pending: false, dismissed: false, pathname: '/' }));
});

test('التحديثات: فحص كل 30 دقيقة على الأكثر وليس أثناء تنزيل', () => {
  const now = 1_000_000_000;
  assert.ok(shouldCheck({ lastCheck: null, now, busy: false, pending: false }));
  assert.ok(!shouldCheck({ lastCheck: now - 1000, now, busy: false, pending: false }));
  assert.ok(shouldCheck({ lastCheck: now - UPDATE_CHECK_INTERVAL_MS, now, busy: false, pending: false }));
  assert.ok(!shouldCheck({ lastCheck: null, now, busy: true, pending: false }));
  assert.ok(!shouldCheck({ lastCheck: null, now, busy: false, pending: true }));
});

test('إعداد المتجر: التحديثات والقنوات والأذونات', () => {
  const app = JSON.parse(readFileSync('app.json', 'utf8')).expo;
  const eas = JSON.parse(readFileSync('eas.json', 'utf8'));
  assert.match(app.updates.url, /^https:\/\/u\.expo\.dev\//);
  assert.deepEqual(app.runtimeVersion, { policy: 'appVersion' });
  assert.equal(eas.build.preview.channel, 'preview');
  assert.equal(eas.build.production.channel, 'production');
  assert.notEqual(eas.build.preview.channel, eas.build.production.channel);
  assert.equal(app.android.allowBackup, false);
  assert.equal(app.ios.config.usesNonExemptEncryption, false);
  assert.ok(app.android.blockedPermissions.includes('android.permission.READ_CALENDAR'));
  assert.equal(new Set(app.android.permissions).size, app.android.permissions.length);
});
