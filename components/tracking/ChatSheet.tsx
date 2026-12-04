import { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, TextInput, View, type ScrollViewInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IconButton } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { RemoteImage } from '@/components/ui/RemoteImage';
import { Text } from '@/components/ui/Text';
import { colors, fonts } from '@/constants/theme';
import { CHAT_GREETING, CHAT_REPLIES, TRACKING_PRACTITIONER } from '@/data/wateenData';
import { pad } from '@/utils/format';

interface Msg {
  id: number;
  from: 'me' | 'them';
  text: string;
  time: string;
}

const now = () => {
  const d = new Date();
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

const QUICK = ['أنا في المنزل', 'البوابة الخلفية', 'كم باقي على الوصول؟'];
const WEB_NO_OUTLINE = Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : null;

/** محادثة فورية (محاكاة) مع الممارس — رسائل المستخدم يساراً كما في تطبيقات المراسلة العربية */
export function ChatSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const insets = useSafeAreaInsets();
  const p = TRACKING_PRACTITIONER;
  const [msgs, setMsgs] = useState<Msg[]>(() => [{ id: 0, from: 'them', text: CHAT_GREETING, time: now() }]);
  const [draft, setDraft] = useState('');
  const [typing, setTyping] = useState(false);
  const replyIdx = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const scrollRef = useRef<ScrollViewInstance>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const send = (text: string) => {
    const t = text.trim();
    if (!t) return;
    setMsgs((m) => [...m, { id: Date.now(), from: 'me', text: t, time: now() }]);
    setDraft('');
    setTyping(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const reply = CHAT_REPLIES[replyIdx.current % CHAT_REPLIES.length];
      replyIdx.current += 1;
      setTyping(false);
      setMsgs((m) => [...m, { id: Date.now() + 1, from: 'them', text: reply, time: now() }]);
    }, 1400);
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose} statusBarTranslucent>
      <View className="flex-1 justify-end">
        <Pressable className="absolute inset-0 bg-navy-900/50" onPress={onClose} accessibilityLabel="إغلاق المحادثة" />
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} className="h-[80%] rounded-t-3xl bg-snow">
          <View className="flex-row items-center gap-3 rounded-t-3xl border-b border-slate-100 bg-white px-4 py-3">
            <RemoteImage uri={p.image} label={p.name} className="h-11 w-11 rounded-full" />
            <View className="flex-1">
              <Text weight="bold" className="text-[15px]">
                {p.name}
              </Text>
              <View className="flex-row items-center gap-1.5">
                <View className="h-2 w-2 rounded-full bg-mint-500" />
                <Text className="text-xs text-slate-500">{typing ? 'يكتب الآن…' : 'متصلة · في الطريق إليك'}</Text>
              </View>
            </View>
            <IconButton icon="x" label="إغلاق" onPress={onClose} size={36} />
          </View>

          <ScrollView
            ref={scrollRef}
            className="flex-1"
            contentContainerClassName="gap-2 p-4"
            onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
          >
            <View className="mb-2 flex-row items-center justify-center gap-1.5">
              <Icon name="lock" size={11} color={colors.slate[400]} />
              <Text className="text-[11px] text-slate-400">المحادثة مشفّرة وتُحذف بعد 30 يوماً من الزيارة</Text>
            </View>
            {msgs.map((m) => {
              const me = m.from === 'me';
              return (
                <View key={m.id} className={`max-w-[80%] rounded-2xl px-3.5 py-2.5 ${me ? 'self-end rounded-bl-md bg-navy-900' : 'self-start rounded-br-md bg-white'}`}>
                  <Text className={`text-sm leading-6 ${me ? 'text-white' : 'text-navy-900'}`}>{m.text}</Text>
                  <Text className={`mt-0.5 text-[10px] ${me ? 'text-white/60' : 'text-slate-400'}`}>{m.time}</Text>
                </View>
              );
            })}
            {typing && (
              <View className="self-start flex-row gap-1 rounded-2xl bg-white px-4 py-3" accessibilityLabel="الممارسة تكتب">
                {[0, 1, 2].map((i) => (
                  <View key={i} className="h-2 w-2 rounded-full bg-slate-300" />
                ))}
              </View>
            )}
          </ScrollView>

          <View className="border-t border-slate-100 bg-white px-3 pt-2" style={{ paddingBottom: Math.max(insets.bottom, 10) }}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-2 pb-2">
              {QUICK.map((q) => (
                <Pressable key={q} onPress={() => send(q)} className="rounded-full border border-slate-200 px-3 py-1.5" accessibilityRole="button">
                  <Text className="text-xs text-slate-600">{q}</Text>
                </Pressable>
              ))}
            </ScrollView>
            <View className="flex-row items-center gap-2">
              <TextInput
                value={draft}
                onChangeText={setDraft}
                placeholder="اكتب رسالة…"
                placeholderTextColor={colors.slate[400]}
                accessibilityLabel="اكتب رسالة للممارس"
                onSubmitEditing={() => send(draft)}
                returnKeyType="send"
                className="h-11 flex-1 rounded-full bg-snow px-4 text-sm text-navy-900"
                style={[{ fontFamily: fonts.regular }, WEB_NO_OUTLINE]}
              />
              <Pressable
                onPress={() => send(draft)}
                disabled={!draft.trim()}
                accessibilityRole="button"
                accessibilityLabel="إرسال"
                className={`h-11 w-11 items-center justify-center rounded-full ${draft.trim() ? 'bg-mint-500' : 'bg-slate-200'}`}
              >
                <Icon name="send" size={18} color={colors.white} flip />
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}
