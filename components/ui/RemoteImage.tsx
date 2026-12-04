import { useState } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '@/constants/theme';
import { Icon } from './Icon';

/** صورة عن بُعد مع بديل لطيف عند فشل التحميل (لا تظهر أيقونة صورة مكسورة). */
export function RemoteImage({
  uri,
  className = '',
  style,
  label,
}: {
  uri: string;
  className?: string;
  style?: StyleProp<ViewStyle>;
  label?: string;
}) {
  const [failed, setFailed] = useState(false);
  return (
    <View className={`overflow-hidden bg-slate-100 ${className}`} style={style} accessibilityLabel={label} accessibilityRole="image">
      {failed ? (
        <LinearGradient colors={[colors.brand[100], colors.mint[100]]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="heart-pulse" size={40} color={colors.brand[700]} style={{ opacity: 0.55 }} />
        </LinearGradient>
      ) : (
        <Image source={{ uri }} style={{ flex: 1 }} contentFit="cover" transition={250} onError={() => setFailed(true)} />
      )}
    </View>
  );
}
