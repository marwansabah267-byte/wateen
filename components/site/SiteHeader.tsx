import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Image } from 'expo-image';
import { usePathname } from 'expo-router';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BRAND } from '@/data/nabd';
import { colors } from '@/constants/theme';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { LOGO } from './images';
import { Container, go, useBreakpoint } from './layout';
import { StoreButtons } from './StoreButtons';

export const NAV = [
  { label: 'الرئيسية', path: '/' },
  { label: 'خدماتنا', path: '/services' },
  { label: 'انضم لفريق نبض', path: '/join' },
  { label: 'المدونة', path: '/blog' },
  { label: 'تواصل معنا', path: '/contact' },
] as const;

export function Logo({ dark }: { dark?: boolean }) {
  return (
    <Pressable onPress={() => go('/')} accessibilityRole="link" accessibilityLabel={`${BRAND.name} — الرئيسية`} className="flex-row items-center gap-2.5">
      <Image source={LOGO} style={{ width: 40, height: 40, borderRadius: 11 }} contentFit="cover" />
      <View>
        <Text weight="bold" className={`text-xl leading-7 ${dark ? 'text-white' : 'text-navy-900'}`}>
          {BRAND.name}
        </Text>
        <Text className={`text-[11px] leading-4 ${dark ? 'text-slate-400' : 'text-slate-500'}`}>{BRAND.tagline}</Text>
      </View>
    </Pressable>
  );
}

const active = (pathname: string, path: string) => (path === '/' ? pathname === '/' : pathname.startsWith(path));

export function SiteHeader() {
  const { wide } = useBreakpoint();
  const insets = useSafeAreaInsets();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const nav = (path: string) => {
    setOpen(false);
    go(path);
  };

  return (
    <View className="z-10 border-b border-slate-100 bg-white" style={{ paddingTop: insets.top }}>
      <Container className="h-[72px] flex-row items-center justify-between gap-4">
        <Logo />
        {wide ? (
          <>
            <View className="flex-row items-center gap-1">
              {NAV.map((n) => (
                <Pressable key={n.path} onPress={() => nav(n.path)} accessibilityRole="link" className="rounded-lg px-3 py-2">
                  {(state) => {
                    const hovered = (state as { hovered?: boolean }).hovered;
                    return (
                    <Text weight={active(pathname, n.path) ? 'bold' : 'medium'} className={`text-[15px] ${active(pathname, n.path) ? 'text-brand-600' : hovered ? 'text-brand-600' : 'text-navy-800'}`}>
                      {n.label}
                    </Text>
                    );
                  }}
                </Pressable>
              ))}
            </View>
            <View className="flex-row items-center gap-3">
              <StoreButtons compact />
              <Pressable onPress={() => nav('/account')} accessibilityRole="link" accessibilityLabel="حسابي" className="h-10 w-10 items-center justify-center rounded-xl border border-slate-200">
                <Icon name="user" size={18} color={colors.navy[900]} />
              </Pressable>
            </View>
          </>
        ) : (
          <View className="flex-row items-center gap-2">
            <Button label="احجز الآن" size="sm" onPress={() => nav('/book')} variant="brand" />
            <Pressable
              onPress={() => setOpen((o) => !o)}
              accessibilityRole="button"
              accessibilityLabel={open ? 'إغلاق القائمة' : 'فتح القائمة'}
              accessibilityState={{ expanded: open }}
              className="h-10 w-10 items-center justify-center rounded-xl border border-slate-200"
            >
              <Icon name={open ? 'x' : 'menu'} size={20} color={colors.navy[900]} />
            </Pressable>
          </View>
        )}
      </Container>
      {!wide && open && (
        <Animated.View entering={FadeIn.duration(150)} className="border-t border-slate-100 bg-white pb-5">
          <Container className="gap-1 pt-2">
            {[...NAV, { label: 'حسابي وطلباتي', path: '/account' }].map((n) => (
              <Pressable key={n.path} onPress={() => nav(n.path)} accessibilityRole="link" className={`flex-row items-center justify-between rounded-xl px-3 py-3.5 ${active(pathname, n.path) ? 'bg-brand-50' : ''}`}>
                <Text weight="semibold" className={`text-base ${active(pathname, n.path) ? 'text-brand-700' : 'text-navy-900'}`}>
                  {n.label}
                </Text>
                <Icon name="chevron-left" size={18} color={colors.slate[400]} />
              </Pressable>
            ))}
            <View className="mt-3 items-start px-3">
              <StoreButtons />
            </View>
          </Container>
        </Animated.View>
      )}
    </View>
  );
}
