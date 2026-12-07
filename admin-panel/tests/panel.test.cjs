const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const S = __dirname, ROOT = path.join(__dirname, '..'), html = fs.readFileSync(path.join(ROOT, 'public/index.html'), 'utf8');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  p.on('dialog', d => d.type() === 'prompt' ? d.accept(d.message().includes('مجموعة') ? 'offers2' : 'promo') : d.accept());
  await p.route('https://www.gstatic.com/**', r => { const f = r.request().url().match(/firebase-(app|auth|firestore)\.js/)[1];
    r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(path.join(S, 'stubs', { app: 'app.js', auth: 'auth.js', firestore: 'fs.js' }[f])) }); });
  await p.route('https://wateen.test/', r => r.fulfill({ contentType: 'text/html', body: html }));
  await p.route('https://wateen.test/site-defaults.json', r => r.fulfill({ contentType: 'application/json', body: fs.readFileSync(path.join(ROOT, 'public/site-defaults.json')) }));
  await p.goto('https://wateen.test/'); await p.waitForSelector('#appView:not(.hidden)');
  const st = () => p.evaluate(() => JSON.parse(JSON.stringify(window.__store)));
  const ok = (name, cond, extra = '') => { console.log(name + ':', cond ? 'OK' : 'FAIL ' + extra); if (!cond) process.exitCode = 1; };
  // خدمة جديدة بحقول التطبيق
  await p.click('[data-add=services]');
  await p.fill('#f_name', 'استشارة قلب'); await p.selectOption('#f_cat', 'doctor'); await p.fill('#f_price', '250000'); await p.fill('#f_oldPrice', '300000');
  await p.fill('#f_duration', '45 دقيقة'); await p.fill('#f_includes', 'تخطيط قلب\nقياس ضغط\n'); await p.fill('#f_maxAge', '');
  await p.check('#f_requiresPrescription');
  await p.click('#formSave'); await p.waitForTimeout(150);
  let s = await st(); const ns = Object.values(s.services).find(x => x.name === 'استشارة قلب');
  ok('add service', ns && ns.cat === 'doctor' && ns.price === 250000 && ns.oldPrice === 300000 && JSON.stringify(ns.includes) === '["تخطيط قلب","قياس ضغط"]' && ns.requiresPrescription === true && ns.maxAge === null && ns.order === 2, JSON.stringify(ns));
  // الحقول المطلوبة: بدون تخصص يُرفض
  await p.click('[data-add=services]'); await p.fill('#f_name', 'بدون تخصص'); await p.fill('#f_price', '1000');
  await p.evaluate(() => document.getElementById('f_cat').removeAttribute('required')); await p.click('#formSave'); await p.waitForTimeout(150);
  s = await st(); ok('required select', !Object.values(s.services).some(x => x.name === 'بدون تخصص') && (await p.textContent('#toast')).includes('التخصص'));
  await p.click('#formCancel');
  // ترتيب وإخفاء وتعديل يحافظ على الحقول الأخرى
  await p.click('#list-services [data-act=up][data-i="1"]'); await p.waitForTimeout(100);
  s = await st(); ok('reorder', s.services[Object.keys(s.services).find(k => s.services[k].name === 'استشارة قلب')].order === 1 && s.services.s1.order === 2);
  await p.click('#list-services [data-act=toggle][data-id=s1]'); await p.waitForTimeout(100);
  s = await st(); ok('toggle', s.services.s1.active === false);
  await p.evaluate(() => { window.__store.services.s1.customX = 'keep'; });
  await p.click('#list-services [data-act=edit][data-id=s1]'); await p.fill('#f_price', '150000'); await p.click('#formSave'); await p.waitForTimeout(100);
  s = await st(); ok('edit keeps extra fields', s.services.s1.price === 150000 && s.services.s1.customX === 'keep' && s.services.s1.cat === 'doctor');
  // تحليل
  await p.click('[data-tab=labTests]'); await p.click('[data-add=labTests]');
  await p.fill('#f_name', 'فيتامين ب12'); await p.selectOption('#f_group', 'vitamins'); await p.fill('#f_price', '35000'); await p.fill('#f_tests', 'B12');
  await p.fill('#f_fasting', '0'); await p.fill('#f_tat', '24 ساعة'); await p.fill('#f_tatH', '24');
  await p.click('#formSave'); await p.waitForTimeout(150);
  s = await st(); const nl = Object.values(s.labTests).find(x => x.name === 'فيتامين ب12');
  ok('add lab test', nl && nl.group === 'vitamins' && nl.price === 35000 && nl.tests[0] === 'B12' && nl.tatH === 24, JSON.stringify(nl));
  // التخصصات ثابتة: لا إضافة ولا حذف
  await p.click('[data-tab=categories]');
  ok('categories fixed', (await p.$('[data-add=categories]')) === null && (await p.$('#list-categories [data-act=del]')) === null);
  await p.click('#list-categories [data-act=edit][data-id=doctor]'); await p.fill('#f_label', 'طبيب منزلي'); await p.click('#formSave'); await p.waitForTimeout(100);
  s = await st(); ok('edit category', s.categories.doctor.label === 'طبيب منزلي');
  // المدن والأحياء
  await p.click('[data-tab=cities]'); await p.click('#list-cities [data-act=edit][data-id=c2]');
  await p.fill('#f_districts', 'رحيم آوه\nالقورية\n'); await p.check('#f_active'); await p.click('#formSave'); await p.waitForTimeout(100);
  s = await st(); ok('city districts', JSON.stringify(s.cities.c2.districts) === '["رحيم آوه","القورية"]' && s.cities.c2.active === true);
  // الرسوم
  await p.click('[data-tab=pricing]'); await p.waitForSelector('#p_EXPRESS_FEE');
  ok('pricing shows defaults', (await p.inputValue('#p_LAB_COLLECTION_FEE')) === '28000' && (await p.inputValue('#p_COUPON_PCT')) === '15');
  await p.fill('#p_EXPRESS_FEE', '40000'); await p.fill('#p_COUPON_PCT', '20'); await p.click('#savePricing'); await p.waitForTimeout(100);
  s = await st(); ok('pricing saved', s.settings.app.pricing.EXPRESS_FEE === 40000 && s.settings.app.pricing.COUPON_PCT === 0.2 && s.settings.app.pricing.VAT_RATE === 0);
  await p.fill('#p_EXPRESS_TO_HOUR', '30'); await p.click('#savePricing'); await p.waitForTimeout(100);
  s = await st(); ok('pricing validation', s.settings.app.pricing.EXPRESS_TO_HOUR === 22);
  // التواصل والترخيص
  await p.click('[data-tab=contact]'); await p.fill('#c_phone', '0555'); await p.click('#saveContact'); await p.waitForTimeout(100);
  s = await st(); ok('iraqi phone validation', s.settings.app.contact.phone === '');
  await p.fill('#c_phone', '07701234567'); await p.fill('#l_moh', 'MOH-123'); await p.click('#saveContact'); await p.waitForTimeout(100);
  s = await st(); ok('contact+license', s.settings.app.contact.phone === '07701234567' && s.settings.app.contact.emergency === '122' && s.settings.app.license.moh === 'MOH-123' && s.settings.app.license.activity === 'رعاية صحية منزلية' && s.settings.app.workingHours);
  // أوقات العمل
  await p.click('[data-tab=hours]'); await p.fill('[data-open=sat]', '08:30'); await p.click('#saveHours'); await p.waitForTimeout(100);
  s = await st(); ok('hours', s.settings.app.workingHours.sat.open === '08:30' && s.settings.app.contact.phone && s.settings.app.pricing.EXPRESS_FEE === 40000);
  // قوائم المحتوى
  await p.click('[data-tab=lists]'); await p.waitForSelector('#cl_TERMS', { state: 'attached' });
  await p.evaluate(() => document.querySelectorAll('#contentLists details').forEach(d => d.open = true));
  await p.fill('#cl_TERMS', 'شرط أول\nشرط ثانٍ'); await p.click('[data-savelist=TERMS]'); await p.waitForTimeout(100);
  s = await st(); ok('lines list saved', JSON.stringify(s.content.TERMS.value) === '["شرط أول","شرط ثانٍ"]');
  await p.fill('#cl_TESTIMONIALS', '{"x":1}'); await p.click('[data-savelist=TESTIMONIALS]'); await p.waitForTimeout(100);
  s = await st(); ok('json list must be array', s.content.TESTIMONIALS.value[0].quote === 'ممتاز' && (await p.textContent('#toast')).includes('قائمة'));
  await p.fill('#cl_TESTIMONIALS', '[{"quote":"رائع","name":"س","place":"أربيل","service":"تمريض"}]'); await p.click('[data-savelist=TESTIMONIALS]'); await p.waitForTimeout(100);
  s = await st(); ok('json list saved', s.content.TESTIMONIALS.value[0].place === 'أربيل');
  // النصوص
  await p.click('[data-tab=content]'); await p.waitForSelector('[id="t_home.heroTitle"]');
  ok('text placeholder default', (await p.getAttribute('[id="t_home.ctaBook"]', 'placeholder')) === 'احجز زيارة منزلية');
  await p.fill('[id="t_home.heroHighlight"]', 'أينما كنت'); await p.fill('[id="t_tab.more"]', 'حسابي');
  await p.click('#saveContent'); await p.waitForTimeout(100);
  s = await st(); ok('texts saved', s.settings.texts['home.heroHighlight'] === 'أينما كنت' && s.settings.texts['tab.more'] === 'حسابي' && s.settings.texts.appName === 'وتين', JSON.stringify(s.settings.texts));
  // الوسائط
  await p.setViewportSize({ width: 1400, height: 1800 });
  const bigJpg = await p.screenshot({ type: 'jpeg', quality: 95, fullPage: true });
  await p.setViewportSize({ width: 390, height: 844 });
  await p.click('[data-tab=media]'); await p.waitForSelector('#m_logo');
  await p.setInputFiles('input[data-for=m_logo]', { name: 'logo.jpg', mimeType: 'image/jpeg', buffer: bigJpg });
  await p.waitForFunction(() => document.getElementById('m_logo').dataset.data);
  await p.fill('#m_cover', 'https://example.com/cover.jpg'); await p.click('#saveMedia'); await p.waitForTimeout(150);
  s = await st(); const M = s.settings.site.media;
  ok('media saved', M.logo.startsWith('data:image/') && M.logo.length <= 280000 && M.cover === 'https://example.com/cover.jpg');
  await p.setInputFiles('input[data-autosave="categories/doctor"]', { name: 'x.jpg', mimeType: 'image/jpeg', buffer: bigJpg });
  await p.waitForTimeout(800); s = await st(); ok('category image autosave', String(s.categories.doctor.image).startsWith('data:image/jpeg'));
  // المظهر
  await p.click('[data-tab=theme]'); await p.waitForSelector('[data-thx=primary]');
  await p.fill('[data-thx=primary]', '#AA0033'); await p.fill('[data-thx=dark]', '123456');
  ok('preview updates', (await p.innerHTML('#themePreview')).includes('#AA0033'));
  await p.click('#saveTheme'); await p.waitForTimeout(100);
  s = await st(); const TH = s.settings.site.theme;
  ok('theme saved', TH.primary === '#AA0033' && TH.dark === '#123456' && TH.secondary === '#10B981' && s.settings.site.media.logo, JSON.stringify(TH));
  await p.click('#resetTheme'); await p.waitForTimeout(150);
  s = await st(); ok('theme reset', s.settings.site.theme.primary === '#1E40AF');
  // الأقسام
  await p.click('[data-tab=sections]'); await p.waitForSelector('[data-sec="0"]');
  await p.uncheck('[data-sec="1"]'); // stats
  await p.click('[data-secmove="3"][data-dir="-1"]'); // services قبل trust
  await p.click('#saveSections'); await p.waitForTimeout(100);
  s = await st(); const HS = s.settings.site.homeSections;
  ok('sections saved', HS[2].key === 'services' && HS[3].key === 'trust' && HS.find(x => x.key === 'stats').visible === false && HS.length === 10, JSON.stringify(HS));
  // advanced: edit service s1, change field type, add json field, delete a field, timestamp preserved
  await p.click('[data-tab=advanced]'); await p.waitForSelector('[data-advedit=s1]'); await p.click('[data-advedit=s1]');
  await p.fill('#advEditor .newkey', 'tags'); await p.click('#advEditor .addfield');
  await p.selectOption('#advEditor .field-row[data-key=tags] .ft', 'json');
  await p.fill('#advEditor .field-row[data-key=tags] .fv', '["a","b"]');
  await p.click('#advEditor .field-row[data-key=customX] .fdel');
  await p.click('#advEditor .savefields'); await p.waitForTimeout(100);
  s = await st(); ok('advanced edit', JSON.stringify(s.services.s1.tags) === '["a","b"]' && !('customX' in s.services.s1) && s.services.s1.price === 150000, JSON.stringify(s.services.s1));
  // bad json rejected
  await p.click('[data-advedit=s1]'); await p.fill('#advEditor .field-row[data-key=tags] .fv', '[oops'); await p.click('#advEditor .savefields'); await p.waitForTimeout(100);
  console.log('bad json rejected:', (await p.textContent('#toast')).includes('JSON') ? 'OK' : 'FAIL');
  // new collection + new doc
  await p.click('#advNewCollection'); await p.waitForTimeout(150); await p.click('#advNewDoc'); await p.waitForTimeout(150);
  let s2 = await st(); console.log('new collection/doc:', s2.settings.panel?.collections?.includes('offers2') && s2.offers2?.promo ? 'OK' : 'FAIL');
  // ===== الأطباء (content/TEAM) =====
  await p.click('[data-tab=team]'); await p.waitForTimeout(100);
  ok('team listed', (await p.textContent('#list-team')).includes('د. مروان'));
  await p.click('[data-add=team]');
  ok('team defaults', (await p.inputValue('#f_langs')) === 'العربية');
  await p.fill('#f_name', 'د. سارة علي'); await p.fill('#f_role', 'أخصائية أطفال'); await p.selectOption('#f_category', 'doctor'); await p.selectOption('#f_gender', 'f');
  await p.fill('#f_exp', '7 سنوات'); await p.fill('#f_rating', '4.86');
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');
  await p.setInputFiles('input[type=file][data-for=f_image]', { name: 'a.png', mimeType: 'image/png', buffer: png }); await p.waitForTimeout(300);
  await p.click('#formSave'); await p.waitForTimeout(150);
  s = await st(); let team = s.content.TEAM.value; const sara = team.find(x => x.name === 'د. سارة علي');
  ok('add doctor', team.length === 2 && sara && sara.gender === 'f' && sara.rating === 4.9 && sara.visits === 0 && sara.license === '' && sara.image.startsWith('data:image') && /^pr-/.test(sara.id) && typeof sara.rating === 'number', JSON.stringify(sara));
  await p.click(`#list-team [data-act=edit][data-id=${sara.id}]`); await p.fill('#f_license', 'IQ-123'); await p.click('#formSave'); await p.waitForTimeout(150);
  s = await st(); team = s.content.TEAM.value; ok('edit doctor keeps image', team[1].license === 'IQ-123' && team[1].image.startsWith('data:image'));
  await p.click('#list-team [data-act=up][data-i="1"]'); await p.waitForTimeout(150);
  s = await st(); ok('reorder doctors', s.content.TEAM.value[0].name === 'د. سارة علي');
  await p.click('#list-team [data-act=del][data-id=pr-marwan]'); await p.waitForTimeout(150);
  s = await st(); ok('delete doctor', s.content.TEAM.value.length === 1);
  await p.click(`#list-team [data-act=del][data-id=${sara.id}]`); await p.waitForTimeout(150);
  s = await st(); ok('keep at least one doctor', s.content.TEAM.value.length === 1);
  ok('no toggle on team', !(await p.$('#list-team [data-act=toggle]')));
  // أيقونة الخدمة من قائمة أيقونات التطبيق
  await p.click('[data-tab=services]'); await p.click('[data-add=services]');
  ok('icon select', (await p.$$eval('#f_icon option', (o) => o.length)) > 100);
  await p.click('#formCancel');
  await p.click('[data-tab=services]'); 
  await p.click('#list-services [data-act=edit][data-id=s1]'); 
  const real = errs.filter(e => !e.includes('ERR_TUNNEL') && !e.includes('ERR_NAME_NOT_RESOLVED') && !e.includes('Failed to load resource')); console.log('JS errors:', real.length ? real : 'none'); if (real.length) process.exitCode = 1;
  await b.close();
})();
