import { Pressable, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Icon } from '@/components/ui/Icon';
import { RemoteImage } from '@/components/ui/RemoteImage';
import { Text } from '@/components/ui/Text';
import { colors, shadows } from '@/constants/theme';
import { CATEGORIES } from '@/data/wateenData';
import type { CategoryId } from '@/data/types';
import { openServices } from '@/utils/navigation';

const DOCTOR_IMG = 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1100&q=80';
const PHYSIO_IMG = 'https://images.unsplash.com/photo-1597764690523-15bea4c581c9?auto=format&fit=crop&w=700&q=80';

function Tile({ cat, className = '', children }: { cat: CategoryId; className?: string; children: React.ReactNode }) {
  return (
    <Pressable
      onPress={() => openServices(cat)}
      accessibilityRole="button"
      accessibilityLabel={`${CATEGORIES[cat].label}، ${CATEGORIES[cat].teaser}`}
      className={`overflow-hidden rounded-3xl ${className}`}
      style={({ pressed }) => [{ transform: [{ scale: pressed ? 0.98 : 1 }] }]}
    >
      {children}
    </Pressable>
  );
}

function Overlay({ children }: { children: React.ReactNode }) {
  return (
    <LinearGradient
      colors={['rgba(15,23,42,0)', 'rgba(15,23,42,0.35)', 'rgba(15,23,42,0.92)']}
      style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, justifyContent: 'flex-end', padding: 18 }}
    >
      {children}
    </LinearGradient>
  );
}

/** شبكة الخدمات الرئيسية (Bento Grid) */
export function ServicesBento() {
  return (
    <View className="gap-3">
      <Tile cat="doctor" className="h-60">
        <RemoteImage uri={DOCTOR_IMG} className="absolute inset-0" label="طبيب يستخدم جهازاً لوحياً أثناء الفحص" />
        <Overlay>
          <View className="flex-row items-center gap-1.5 self-start rounded-full bg-white/15 px-3 py-1">
            <Icon name="clock" size={13} color={colors.white} />
            <Text className="text-[11px] text-white">من 30 إلى 60 دقيقة</Text>
          </View>
          <Text weight="bold" className="mt-2.5 text-2xl text-white">
            زيارة طبيب للمنزل
          </Text>
          <Text className="mt-1 text-[13px] leading-6 text-slate-200">طب عام، أطفال، باطنية، ورعاية كبار السن — مع وصفة وإجازة مرضية إلكترونية.</Text>
          <View className="mt-2 flex-row items-center gap-1.5">
            <Text weight="semibold" className="text-sm text-mint-200">
              {CATEGORIES.doctor.teaser}
            </Text>
            <Icon name="arrow-left" size={16} color={colors.mint[200]} />
          </View>
        </Overlay>
      </Tile>

      <View className="flex-row gap-3">
        <Tile cat="lab" className="h-44 flex-1 bg-brand-50">
          <View className="flex-1 justify-between p-4">
            <View className="h-12 w-12 items-center justify-center rounded-2xl bg-white" style={shadows.soft}>
              <Icon name="test-tubes" size={22} color={colors.brand[700]} />
            </View>
            <View>
              <Text weight="bold" className="text-base">
                {CATEGORIES.lab.label}
              </Text>
              <Text className="mt-0.5 text-xs leading-5 text-slate-600">{CATEGORIES.lab.teaser}</Text>
            </View>
          </View>
        </Tile>
        <Tile cat="nursing" className="h-44 flex-1 bg-mint-50">
          <View className="flex-1 justify-between p-4">
            <View className="h-12 w-12 items-center justify-center rounded-2xl bg-white" style={shadows.soft}>
              <Icon name="syringe" size={22} color={colors.mint[600]} />
            </View>
            <View>
              <Text weight="bold" className="text-base">
                {CATEGORIES.nursing.label}
              </Text>
              <Text className="mt-0.5 text-xs leading-5 text-slate-600">{CATEGORIES.nursing.teaser}</Text>
            </View>
          </View>
        </Tile>
      </View>

      <View className="flex-row gap-3">
        <Tile cat="physio" className="h-44 flex-1">
          <RemoteImage uri={PHYSIO_IMG} className="absolute inset-0" label="جلسة علاج طبيعي" />
          <Overlay>
            <Text weight="bold" className="text-base text-white">
              العلاج الطبيعي والتأهيل
            </Text>
            <Text className="mt-0.5 text-xs text-slate-200">{CATEGORIES.physio.teaser}</Text>
          </Overlay>
        </Tile>
        <Tile cat="radiology" className="h-44 flex-1 border border-slate-200 bg-white">
          <View className="flex-1 justify-between p-4">
            <View className="h-12 w-12 items-center justify-center rounded-2xl bg-navy-900">
              <Icon name="scan-line" size={22} color={colors.white} />
            </View>
            <View>
              <Text weight="bold" className="text-base">
                {CATEGORIES.radiology.label}
              </Text>
              <Text className="mt-0.5 text-xs leading-5 text-slate-600">{CATEGORIES.radiology.teaser}</Text>
            </View>
          </View>
        </Tile>
      </View>
    </View>
  );
}
