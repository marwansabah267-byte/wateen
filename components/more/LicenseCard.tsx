import { useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { Icon, type IconName } from '@/components/ui/Icon';
import { Text, ltr } from '@/components/ui/Text';
import { colors } from '@/constants/theme';
import { LICENSE } from '@/data/wateenData';

function Row({ icon, label, value }: { icon: IconName; label: string; value: string }) {
  return (
    <View className="flex-row items-center gap-3 py-2.5">
      <Icon name={icon} size={16} color={colors.mint[200]} />
      <Text className="flex-1 text-xs text-white/70">{label}</Text>
      <Text weight="semibold" className="text-[13px] text-white" selectable>
        {value}
      </Text>
    </View>
  );
}

/** بطاقة الترخيص والاعتمادات مع التحقق (محاكاة) */
export function LicenseCard() {
  const [state, setState] = useState<'idle' | 'checking' | 'ok'>('idle');
  const verify = () => {
    setState('checking');
    setTimeout(() => setState('ok'), 1200);
  };
  return (
    <View className="rounded-3xl bg-navy-900 p-4">
      <View className="flex-row items-center gap-3">
        <View className="h-11 w-11 items-center justify-center rounded-2xl bg-white/10">
          <Icon name="landmark" size={20} color={colors.mint[200]} />
        </View>
        <View className="flex-1">
          <Text weight="bold" className="text-[15px] text-white">
            منشأة مرخّصة من وزارة الصحة
          </Text>
          <Text className="text-xs text-white/70">
            {[LICENSE.activity, LICENSE.validUntil].filter(Boolean).join(' · ')}
          </Text>
        </View>
      </View>
      <View className="mt-3 border-t border-white/10">
        {!!LICENSE.moh && <Row icon="badge-check" label="رقم ترخيص وزارة الصحة" value={ltr(LICENSE.moh)} />}
        {!!LICENSE.cr && <Row icon="briefcase" label="السجل التجاري" value={ltr(LICENSE.cr)} />}
        {!!LICENSE.vat && <Row icon="receipt-text" label="الرقم الضريبي" value={ltr(LICENSE.vat)} />}
        <Row icon="lock-keyhole" label="تشفير البيانات" value={ltr('AES-256 · TLS 1.3')} />
        <Row icon="map-pin" label="نطاق الخدمة" value={LICENSE.cities} />
      </View>
      {state === 'ok' ? (
        <View className="mt-3 flex-row items-center gap-2 rounded-2xl bg-mint-500/15 p-3" accessibilityLiveRegion="polite">
          <Icon name="circle-check" size={18} color={colors.mint[500]} />
          <Text weight="medium" className="flex-1 text-xs leading-5 text-mint-100">
            الترخيص ساري ومطابق لسجل المنشآت الصحية (تحقق تجريبي).
          </Text>
        </View>
      ) : (
        <View className="mt-3">
          {state === 'checking' ? (
            <View className="h-12 flex-row items-center justify-center gap-2 rounded-xl bg-white/10">
              <ActivityIndicator color={colors.white} />
              <Text className="text-sm text-white">جارٍ التحقق…</Text>
            </View>
          ) : (
            <Button label="تحقّق من الترخيص" icon="shield-check" variant="mint" onPress={verify} />
          )}
        </View>
      )}
    </View>
  );
}
