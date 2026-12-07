import { useEffect, type ReactNode } from 'react';
import { Platform, ScrollView, View } from 'react-native';
import { Stack } from 'expo-router';
import { BRAND } from '@/data/nabd';
import { SiteFooter } from './SiteFooter';
import { SiteHeader } from './SiteHeader';

/**
 * هيكل كل صفحة: الشريط العلوي ثابت، والمحتوى ثم التذييل داخل التمرير.
 * title يضبط عنوان تبويب المتصفح، وdescription وصف الصفحة لمحركات البحث.
 */
export function Page({ title, description, children, footer = true, bg = 'bg-white' }: { title?: string; description?: string; children: ReactNode; footer?: boolean; bg?: string }) {
  const full = title ? `${title} | ${BRAND.name}` : `${BRAND.name} — ${BRAND.tagline} في العراق`;
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    document.title = full;
    if (description) {
      let meta = document.querySelector('meta[name="description"]');
      if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute('name', 'description');
        document.head.appendChild(meta);
      }
      meta.setAttribute('content', description);
    }
  }, [full, description]);

  return (
    <View className={`flex-1 ${bg}`}>
      <Stack.Screen options={{ title: full }} />
      <SiteHeader />
      <ScrollView className="flex-1" contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
        <View className="flex-1">{children}</View>
        {footer && <SiteFooter />}
      </ScrollView>
    </View>
  );
}
