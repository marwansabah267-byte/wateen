import { useState } from 'react';
import { Platform, ScrollView, Share, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { FlagBadge } from '@/components/health/ReportCard';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { Text, ltr } from '@/components/ui/Text';
import { toast } from '@/components/ui/Toast';
import { colors } from '@/constants/theme';
import { ITEMS_BY_ID, REPORTS, RESULT_CONSULT_SERVICE_ID, RESULT_FLAGS } from '@/data/wateenData';
import type { ReportRow } from '@/data/types';
import { hour12, prettyDate, sar } from '@/utils/format';
import { openBooking } from '@/utils/navigation';
import { makeShareLink, rangePosition } from '@/utils/report';
import { useCatalogVersion } from '@/data/remote';

function RangeBar({ row }: { row: ReportRow }) {
  const r = rangePosition(row);
  if (!r) return null;
  const f = RESULT_FLAGS[row.flag];
  // الشريط من اليسار لليمين (أرقام): القيم الأقل يساراً
  return (
    <View className="mt-3" style={{ direction: 'ltr' }} accessible={false} importantForAccessibility="no-hide-descendants">
      <View className="h-2 flex-row overflow-hidden rounded-full bg-amber-50">
        <View style={{ width: `${r.lo * 100}%` }} className="bg-amber-50" />
        <View style={{ width: `${(r.hi - r.lo) * 100}%` }} className="bg-mint-100" />
        <View className="flex-1 bg-red-50" />
      </View>
      <View className="absolute -top-1 h-4 w-4 rounded-full border-[3px] border-white" style={{ left: `${r.pos * 100}%`, marginLeft: -8, backgroundColor: f.fg }} />
    </View>
  );
}

export default function ReportScreen() {
  useCatalogVersion(); // يعيد الرسم عند تعديل البيانات من لوحة الإدارة
  const { id } = useLocalSearchParams<{ id: string }>();
  const r = REPORTS.find((x) => x.id === id);
  const [link, setLink] = useState<ReturnType<typeof makeShareLink> | null>(null);
  const consult = ITEMS_BY_ID[RESULT_CONSULT_SERVICE_ID];

  if (!r) {
    return (
      <View className="flex-1 items-center justify-center gap-3 bg-snow p-8">
        <Icon name="search-x" size={32} color={colors.slate[400]} />
        <Text weight="semibold">التقرير غير موجود</Text>
        <Button label="العودة إلى الملف الصحي" variant="outline" onPress={() => router.navigate('/health')} />
      </View>
    );
  }

  const share = async () => {
    const l = link ?? makeShareLink(r.id);
    setLink(l);
    const message = `تقرير «${r.title}» من وتين — رابط آمن صالح حتى ${prettyDate(l.expires.toISOString().slice(0, 10))}:\n${l.url}`;
    if (Platform.OS === 'web') {
      await Clipboard.setStringAsync(l.url);
      toast('تم إنشاء رابط آمن ونسخه', 'success');
      return;
    }
    try {
      await Share.share({ message });
    } catch {
      await Clipboard.setStringAsync(l.url);
      toast('تم نسخ الرابط الآمن', 'success');
    }
  };

  return (
    <>
      <Stack.Screen options={{ title: r.type === 'lab' ? 'نتيجة التحليل' : 'تقرير الزيارة' }} />
      <ScrollView className="flex-1 bg-snow" contentContainerClassName="gap-4 p-4 pb-12">
        <View className="rounded-3xl bg-white p-4">
          <View className="flex-row items-start gap-3">
            <View className={`h-12 w-12 items-center justify-center rounded-2xl ${r.type === 'lab' ? 'bg-brand-50' : 'bg-mint-50'}`}>
              <Icon name={r.type === 'lab' ? 'flask-conical' : 'stethoscope'} size={22} color={r.type === 'lab' ? colors.brand[600] : colors.mint[600]} />
            </View>
            <View className="flex-1 gap-1">
              <Text weight="bold" className="text-lg" accessibilityRole="header">
                {r.title}
              </Text>
              <Text className="text-xs text-slate-500">{prettyDate(r.date)}</Text>
              <Text className="text-xs text-slate-500">{r.by}</Text>
            </View>
            <FlagBadge flag={r.status} />
          </View>
        </View>

        {/* القيم */}
        <View className="gap-2.5">
          {r.rows.map((row) => {
            const f = RESULT_FLAGS[row.flag];
            return (
              <View
                key={row.name}
                className="rounded-2xl border bg-white p-4"
                style={{ borderColor: row.flag === 'normal' ? colors.slate[100] : f.bg }}
                accessible
                accessibilityLabel={`${row.name}: ${row.value} ${row.unit}، المعدل المرجعي ${row.range}، ${f.label}`}
              >
                <View className="flex-row items-start gap-3">
                  <View className="flex-1">
                    <Text weight="semibold" className="text-[13px]">
                      {row.name}
                    </Text>
                    <Text className="mt-1 text-[11px] text-slate-500">
                      المعدل المرجعي: {ltr(`${row.range} ${row.unit}`)}
                    </Text>
                  </View>
                  <View className="items-end gap-1">
                    <Text weight="bold" className="text-lg" style={{ color: row.flag === 'normal' ? colors.navy[900] : f.fg }}>
                      {ltr(row.value)} <Text className="text-[11px] text-slate-500">{ltr(row.unit)}</Text>
                    </Text>
                    <FlagBadge flag={row.flag} />
                  </View>
                </View>
                <RangeBar row={row} />
              </View>
            );
          })}
        </View>

        {/* القراءة المبسطة */}
        <View className="rounded-3xl bg-brand-50 p-4">
          <View className="mb-2 flex-row items-center gap-2">
            <Icon name="sparkles" size={18} color={colors.brand[600]} />
            <Text weight="bold" className="text-[15px] text-brand-700">
              {r.type === 'lab' ? 'القراءة الطبية المبسّطة' : 'ملخص الطبيب'}
            </Text>
          </View>
          <Text className="text-[13px] leading-7 text-navy-800">{r.note}</Text>
          <Text className="mt-2 text-[10px] text-slate-500">القراءة المبسّطة للتوعية ولا تُغني عن استشارة طبيبك.</Text>
        </View>

        {/* المشاركة الآمنة */}
        <View className="gap-3 rounded-3xl bg-white p-4">
          <View className="flex-row items-center gap-2">
            <Icon name="share-2" size={18} color={colors.navy[800]} />
            <Text weight="bold" className="flex-1 text-[15px]">
              مشاركة آمنة مع طبيبك
            </Text>
          </View>
          <Text className="text-xs leading-5 text-slate-500">ننشئ رابطاً مشفّراً لمرة واحدة ينتهي بعد 72 ساعة، ويُسجَّل كل اطّلاع عليه في سجل التدقيق.</Text>
          {link && (
            <View className="flex-row items-center gap-2 rounded-xl bg-snow p-3">
              <Icon name="lock" size={14} color={colors.mint[600]} />
              <View className="flex-1">
                <Text weight="medium" className="text-xs" selectable numberOfLines={1}>
                  {ltr(link.url)}
                </Text>
                <Text className="text-[10px] text-slate-500">
                  ينتهي {prettyDate(link.expires.toISOString().slice(0, 10))} · {hour12(link.expires.getHours())}
                </Text>
              </View>
            </View>
          )}
          <Button label={link ? 'مشاركة الرابط مجدداً' : 'إنشاء رابط مشاركة آمن'} icon="share-2" variant="outline" onPress={share} />
        </View>

        {/* استشارة فيديو */}
        {consult && (
          <View className="gap-3 rounded-3xl bg-navy-900 p-4">
            <View className="flex-row items-center gap-3">
              <View className="h-11 w-11 items-center justify-center rounded-2xl bg-white/10">
                <Icon name="video" size={20} color={colors.mint[200]} />
              </View>
              <View className="flex-1">
                <Text weight="bold" className="text-[15px] text-white">
                  ناقش نتيجتك مع طبيب
                </Text>
                <Text className="text-xs text-white/70">
                  {consult.name} · {consult.duration} · {sar(consult.price)}
                </Text>
              </View>
            </View>
            <Button label="احجز استشارة فيديو" icon="video" variant="mint" onPress={() => openBooking({ itemIds: [consult.id] })} />
          </View>
        )}
      </ScrollView>
    </>
  );
}
