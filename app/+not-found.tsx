import { View } from 'react-native';
import { colors } from '@/constants/theme';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { go } from '@/components/site/layout';
import { Page } from '@/components/site/Page';

export default function NotFound() {
  return (
    <Page title="الصفحة غير موجودة" bg="bg-snow">
      <View className="flex-1 items-center justify-center gap-4 px-6 py-24">
        <Icon name="search-x" size={48} color={colors.slate[400]} />
        <Text weight="bold" className="text-2xl">
          الصفحة غير موجودة
        </Text>
        <Text className="text-center text-[15px] text-slate-500">ربما تغيّر الرابط أو حُذفت الصفحة.</Text>
        <Button label="العودة للرئيسية" variant="brand" onPress={() => go('/')} />
      </View>
    </Page>
  );
}
