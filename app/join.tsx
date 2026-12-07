import { useState } from 'react';
import { View } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { AVAILABILITY, DEGREES, GOVERNORATES, JOIN_BENEFITS, normalizeIraqiPhone, SPECIALTIES } from '@/data/nabd';
import { colors } from '@/constants/theme';
import { ApiError, createApplication } from '@/services/api';
import { toEnglishDigits } from '@/utils/arabic';
import { Button } from '@/components/ui/Button';
import { Icon, type IconName } from '@/components/ui/Icon';
import { ltr, Text } from '@/components/ui/Text';
import { toast } from '@/components/ui/Toast';
import { Card, Checkbox, Choices, Field } from '@/components/site/Form';
import { SITE_IMAGES } from '@/components/site/images';
import { Container, go, Grid, useBreakpoint } from '@/components/site/layout';
import { Page } from '@/components/site/Page';

type Form = Record<'fullName' | 'birthYear' | 'phone' | 'email' | 'area' | 'institution' | 'graduationYear' | 'licenseNo' | 'experienceYears' | 'workplace' | 'cvUrl' | 'about', string>;
const EMPTY: Form = { fullName: '', birthYear: '', phone: '', email: '', area: '', institution: '', graduationYear: '', licenseNo: '', experienceYears: '', workplace: '', cvUrl: '', about: '' };

function Section({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <Card className="gap-4">
      <View className="flex-row items-center gap-3">
        <View className="h-8 w-8 items-center justify-center rounded-full bg-brand-600">
          <Text weight="bold" className="text-white">
            {n}
          </Text>
        </View>
        <Text weight="bold" className="text-lg">
          {title}
        </Text>
      </View>
      {children}
    </Card>
  );
}

export default function Join() {
  const { wide, medium } = useBreakpoint();
  const [f, setF] = useState<Form>(EMPTY);
  const [gender, setGender] = useState<'m' | 'f' | null>(null);
  const [governorate, setGovernorate] = useState<string | null>(null);
  const [specialty, setSpecialty] = useState<string | null>(null);
  const [degree, setDegree] = useState<string | null>(null);
  const [availability, setAvailability] = useState<string[]>([]);
  const [transport, setTransport] = useState<'yes' | 'no' | null>(null);
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [doneId, setDoneId] = useState<string | null>(null);

  const bind = (k: keyof Form) => ({ value: f[k], onChangeText: (t: string) => setF((x) => ({ ...x, [k]: t })), error: errors[k] });
  const num = (s: string) => Number(toEnglishDigits(s).trim());

  const submit = async () => {
    const e: Record<string, string> = {};
    if (f.fullName.trim().split(/\s+/).length < 3) e.fullName = 'أدخل الاسم الثلاثي';
    if (!gender) e.gender = 'اختر الجنس';
    if (!/^\d{4}$/.test(toEnglishDigits(f.birthYear).trim())) e.birthYear = 'أدخل سنة الميلاد بأربعة أرقام';
    if (!normalizeIraqiPhone(toEnglishDigits(f.phone))) e.phone = 'أدخل رقم جوال عراقي صحيح';
    if (!governorate) e.governorate = 'اختر المحافظة';
    if (f.area.trim().length < 2) e.area = 'اكتب المنطقة أو القضاء';
    if (!specialty) e.specialty = 'اختر التخصص';
    if (!degree) e.degree = 'اختر الشهادة';
    if (f.institution.trim().length < 3) e.institution = 'اكتب اسم الكلية أو المعهد';
    if (!/^\d{4}$/.test(toEnglishDigits(f.graduationYear).trim())) e.graduationYear = 'أدخل سنة التخرّج بأربعة أرقام';
    if (f.licenseNo.trim().length < 3) e.licenseNo = 'أدخل رقم الإجازة أو الهوية النقابية';
    if (f.experienceYears.trim() === '' || isNaN(num(f.experienceYears))) e.experienceYears = 'أدخل عدد سنوات الخبرة (0 إن لم تكن لديك خبرة)';
    if (!availability.length) e.availability = 'اختر وقتاً واحداً على الأقل';
    if (!consent) e.consent = 'يجب الإقرار بصحة المعلومات';
    setErrors(e);
    if (Object.keys(e).length) return toast('راجع الحقول المظلّلة باللون الأحمر', 'error');
    setBusy(true);
    try {
      const r = await createApplication({
        fullName: f.fullName.trim(),
        gender,
        birthYear: num(f.birthYear),
        phone: toEnglishDigits(f.phone),
        email: f.email.trim(),
        governorate,
        area: f.area.trim(),
        specialty,
        degree,
        institution: f.institution.trim(),
        graduationYear: num(f.graduationYear),
        licenseNo: toEnglishDigits(f.licenseNo).trim(),
        experienceYears: Math.round(num(f.experienceYears)),
        workplace: f.workplace.trim(),
        availability,
        hasTransport: transport === 'yes',
        cvUrl: f.cvUrl.trim(),
        about: f.about.trim(),
        consent: true,
      });
      setDoneId(r.id);
    } catch (err) {
      if (err instanceof ApiError && err.field) setErrors({ [err.field]: err.message });
      toast(err instanceof ApiError ? err.message : 'تعذّر الإرسال، حاول مجدداً', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Page title="انضم لفريق نبض" description="انضم إلى فريق نبض+ للرعاية المنزلية في العراق: ممرضون ومعالجون طبيعيون وفنيو مختبر." bg="bg-snow">
      <View className="overflow-hidden">
        <Image source={SITE_IMAGES.join} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} contentFit="cover" contentPosition="top" />
        <LinearGradient colors={['rgba(5,6,8,0.88)', 'rgba(10,79,134,0.75)', 'rgba(31,164,99,0.35)']} start={{ x: 1, y: 0 }} end={{ x: 0, y: 1 }} style={{ position: 'absolute', inset: 0 }} />
        <Container className="gap-4 py-16">
          <Text weight="bold" className={`${medium ? 'text-[40px] leading-[60px]' : 'text-[30px] leading-[46px]'} text-white`}>
            انضم إلى فريق نبض الطبي
          </Text>
          <Text className="max-w-[640px] text-[16px] leading-8 text-slate-200">
            هل أنت ممرض أو ممرضة، معالج طبيعي، أو فني مختبر؟ قدّم بياناتك، وبعد مراجعة شهاداتك يتواصل معك فريقنا لإكمال الانضمام.
          </Text>
        </Container>
      </View>

      <Container className="gap-8 py-12">
        <Grid cols={wide ? 4 : medium ? 2 : 1} gap={14}>
          {JOIN_BENEFITS.map((b) => (
            <View key={b.title} className="h-full gap-2 rounded-3xl bg-white p-5">
              <Icon name={b.icon as IconName} size={24} color={colors.mint[600]} />
              <Text weight="bold" className="text-[16px]">
                {b.title}
              </Text>
              <Text className="text-[13px] leading-6 text-slate-500">{b.body}</Text>
            </View>
          ))}
        </Grid>

        {doneId ? (
          <Card className="items-center gap-4 py-12">
            <View className="h-20 w-20 items-center justify-center rounded-full bg-mint-100">
              <Icon name="circle-check" size={44} color={colors.mint[600]} />
            </View>
            <Text weight="bold" className="text-2xl">
              وصلنا طلبك
            </Text>
            <Text className="max-w-[480px] text-center text-[15px] leading-7 text-slate-500">
              شكراً لاهتمامك بالانضمام إلى نبض+. سنراجع بياناتك ونتواصل معك على رقمك خلال أيام العمل القادمة. رقم الطلب: {ltr(doneId)}
            </Text>
            <Button label="العودة للرئيسية" variant="outline" onPress={() => go('/')} />
          </Card>
        ) : (
          <View className="w-full max-w-[860px] gap-5 self-center">
            <Text weight="bold" className="text-[24px]">
              نموذج الانضمام
            </Text>
            <Section n={1} title="المعلومات الشخصية">
              <Field label="الاسم الثلاثي" placeholder="كما في الهوية" autoComplete="name" maxLength={80} {...bind('fullName')} />
              <Choices label="الجنس" options={[{ value: 'f' as const, label: 'أنثى' }, { value: 'm' as const, label: 'ذكر' }]} value={gender} onChange={setGender} error={errors.gender} />
              <View className={`${medium ? 'flex-row' : ''} gap-4`}>
                <View className="flex-1">
                  <Field label="سنة الميلاد" placeholder="1995" keyboardType="number-pad" ltrInput maxLength={4} {...bind('birthYear')} />
                </View>
                <View className="flex-1">
                  <Field label="رقم الجوال (واتساب)" placeholder="07XX XXX XXXX" keyboardType="phone-pad" autoComplete="tel" ltrInput maxLength={16} {...bind('phone')} />
                </View>
              </View>
              <Field label="البريد الإلكتروني" optional placeholder="name@example.com" keyboardType="email-address" autoCapitalize="none" autoComplete="email" ltrInput maxLength={120} {...bind('email')} />
              <Choices label="المحافظة" options={GOVERNORATES} value={governorate} onChange={setGovernorate} error={errors.governorate} />
              <Field label="المنطقة أو القضاء" placeholder="مثال: الكرادة" maxLength={80} {...bind('area')} />
            </Section>

            <Section n={2} title="المؤهلات والخبرة">
              <Choices label="التخصص" options={SPECIALTIES} value={specialty} onChange={setSpecialty} error={errors.specialty} />
              <Choices label="الشهادة" options={DEGREES} value={degree} onChange={setDegree} error={errors.degree} />
              <View className={`${medium ? 'flex-row' : ''} gap-4`}>
                <View className="flex-[2]">
                  <Field label="الكلية أو المعهد" placeholder="مثال: كلية التمريض — جامعة بغداد" maxLength={120} {...bind('institution')} />
                </View>
                <View className="flex-1">
                  <Field label="سنة التخرّج" placeholder="2018" keyboardType="number-pad" ltrInput maxLength={4} {...bind('graduationYear')} />
                </View>
              </View>
              <View className={`${medium ? 'flex-row' : ''} gap-4`}>
                <View className="flex-[2]">
                  <Field label="رقم إجازة ممارسة المهنة أو الهوية النقابية" ltrInput maxLength={40} {...bind('licenseNo')} />
                </View>
                <View className="flex-1">
                  <Field label="سنوات الخبرة" placeholder="0" keyboardType="number-pad" ltrInput maxLength={2} {...bind('experienceYears')} />
                </View>
              </View>
              <Field label="مكان العمل الحالي" optional placeholder="مستشفى، مركز صحي، عيادة…" maxLength={120} {...bind('workplace')} />
            </Section>

            <Section n={3} title="التوفّر والعمل">
              <Choices
                label="الأوقات التي تناسبك للعمل"
                options={AVAILABILITY}
                value={availability}
                multi
                onChange={(v) => setAvailability((cur) => (cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v]))}
                error={errors.availability}
              />
              <Choices label="هل لديك وسيلة نقل؟" options={[{ value: 'yes' as const, label: 'نعم' }, { value: 'no' as const, label: 'لا' }]} value={transport} onChange={setTransport} optional />
              <Field label="رابط السيرة الذاتية" optional placeholder="https://drive.google.com/…" keyboardType="url" autoCapitalize="none" ltrInput maxLength={400} hint="ارفع سيرتك على Google Drive أو أي خدمة مشابهة وضع الرابط هنا" {...bind('cvUrl')} />
              <Field label="نبذة عنك" optional placeholder="خبراتك في الرعاية المنزلية، المهارات، اللغات…" multiline maxLength={800} {...bind('about')} />
            </Section>

            <Card className="gap-4">
              <Checkbox checked={consent} onChange={setConsent} error={errors.consent}>
                <Text className="text-[14px] leading-7 text-slate-600">
                  أُقرّ بأن المعلومات أعلاه صحيحة، وأوافق على أن يتحقق فريق نبض+ من شهاداتي وإجازة ممارسة المهنة، وعلى{' '}
                  <Text className="text-[14px] text-brand-600" onPress={() => go('/privacy')}>
                    سياسة الخصوصية
                  </Text>
                  .
                </Text>
              </Checkbox>
              <Button label="إرسال الطلب" variant="brand" size="lg" icon="send" loading={busy} onPress={submit} />
            </Card>
          </View>
        )}
      </Container>
    </Page>
  );
}
