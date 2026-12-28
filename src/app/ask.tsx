import { useMutation } from '@tanstack/react-query';
import { Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { ActivityIndicator, Alert, FlatList, Keyboard, KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AnswerView } from '@/features/ask/components/AnswerView';
import { ask, AskError, report } from '@/features/ask/service';
import { useAskStore, type Turn } from '@/features/ask/store';
import { isArabicScript } from '@/features/quran/search/engine';
import { useQuranSettings } from '@/features/quran/store';
import { useTranslation } from '@/features/quran/translations';
import { useI18n } from '@/i18n';
import { isSupabaseConfigured } from '@/lib/supabase';
import { MIN_TOUCH, radius, spacing, useTheme } from '@/theme';
import { Button, Card, Icon, MessageState, Text } from '@/ui';

const EXAMPLES = ['ask.example1', 'ask.example2', 'ask.example3', 'ask.example4'] as const;
const MAX_LENGTH = 1000;

/** AI Deen: questions answered from the Quran and hadith, with the sources shown. */
export default function AskScreen() {
  const { t } = useI18n();
  const agreed = useAskStore((s) => s.agreed);
  if (!isSupabaseConfigured) return <MessageState icon="cloud-offline-outline" title={t('ask.notReadyTitle')} body={t('ask.not_ready')} />;
  return agreed ? <Conversation /> : <Welcome />;
}

/** What the assistant is, and agreement to send questions to the AI provider. */
function Welcome() {
  const { t } = useI18n();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const agree = useAskStore((s) => s.agree);
  const points = [
    ['book-outline', 'ask.aboutSources'],
    ['alert-circle-outline', 'ask.aboutMistakes'],
    ['people-outline', 'ask.aboutScholar'],
    ['lock-closed-outline', 'ask.aboutPrivacy'],
  ] as const;
  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={[styles.welcome, { paddingBottom: insets.bottom + spacing.xl }]}>
      <Text variant="title" accessibilityRole="header">
        {t('ask.welcome')}
      </Text>
      {points.map(([icon, key]) => (
        <View key={key} style={styles.point}>
          <Icon name={icon} size={24} color="primary" />
          <Text style={styles.fill}>{t(key)}</Text>
        </View>
      ))}
      <Button label={t('ask.agree')} onPress={agree} />
    </ScrollView>
  );
}

function Conversation() {
  const { t, lang } = useI18n();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const turns = useAskStore((s) => s.turns);
  const add = useAskStore((s) => s.add);
  const clear = useAskStore((s) => s.clear);
  // Hadith are shown in the language the user reads the Quran in, where there is one.
  const quranLanguage = useTranslation(useQuranSettings((s) => s.translation)).language;
  // A search can bring its question along; it is sent only when the user taps Send.
  const { q } = useLocalSearchParams<{ q?: string }>();
  const [text, setText] = useState(q ?? '');
  const [top, setTop] = useState(0);
  const [keyboard, setKeyboard] = useState(false);
  const screen = useRef<ComponentRef<typeof View>>(null);
  const list = useRef<FlatList<Turn>>(null);

  useEffect(() => {
    const shown = Keyboard.addListener('keyboardDidShow', () => setKeyboard(true));
    const hidden = Keyboard.addListener('keyboardDidHide', () => setKeyboard(false));
    return () => {
      shown.remove();
      hidden.remove();
    };
  }, []);

  const send = useMutation({
    mutationFn: (question: string) => ask(question, lang === 'ar' ? 'ar' : quranLanguage, turns),
    // Without internet, say so at once instead of waiting for it.
    networkMode: 'always',
    retry: false,
    onSuccess: ({ answer }, question) => add({ id: `${Date.now()}`, question, answer }),
    onError: (_, question) => setText((typed) => typed || question),
  });

  const submit = (question: string) => {
    const trimmed = question.trim();
    if (!trimmed || send.isPending) return;
    setText('');
    send.mutate(trimmed);
  };
  const confirmClear = () =>
    Alert.alert(t('ask.clearTitle'), undefined, [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('ask.clear'), style: 'destructive', onPress: clear },
    ]);

  const code = send.error instanceof AskError ? send.error.code : 'failed';
  const canSend = text.trim().length > 0 && !send.isPending;

  return (
    <View
      ref={screen}
      onLayout={() => screen.current?.measureInWindow((_x, y) => setTop(y))}
      style={[styles.fill, { backgroundColor: colors.background }]}>
      <Stack.Screen
        options={{
          headerRight: turns.length
            ? () => (
                <Pressable onPress={confirmClear} accessibilityRole="button" accessibilityLabel={t('ask.clear')} style={styles.iconButton}>
                  <Icon name="trash-outline" size={21} color="primary" />
                </Pressable>
              )
            : undefined,
        }}
      />
      <KeyboardAvoidingView behavior="padding" keyboardVerticalOffset={top} style={styles.fill}>
        <FlatList
          ref={list}
          data={turns}
          keyExtractor={(turn) => turn.id}
          renderItem={({ item }) => <TurnView turn={item} />}
          ItemSeparatorComponent={() => <View style={{ height: spacing.xl }} />}
          ListEmptyComponent={send.isPending ? undefined : <Examples onPick={submit} />}
          ListFooterComponent={
            send.isPending ? (
              <View style={styles.pending}>
                <Bubble text={send.variables} />
                <View style={styles.searching} accessibilityLiveRegion="polite">
                  <ActivityIndicator color={colors.primary} />
                  <Text color="textMuted">{t('ask.searching')}</Text>
                </View>
              </View>
            ) : send.isError ? (
              <Text color="danger" style={styles.pending} accessibilityLiveRegion="polite">
                {t(`ask.${code}`)}
              </Text>
            ) : undefined
          }
          // Bring the question just sent into view; a finished answer is read from its start.
          onContentSizeChange={() => send.isPending && list.current?.scrollToEnd({ animated: true })}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          contentContainerStyle={styles.list}
        />
        <View style={[styles.composer, { borderTopColor: colors.border, paddingBottom: spacing.sm + (keyboard ? 0 : insets.bottom) }]}>
          <View style={[styles.inputRow, { backgroundColor: colors.surfaceAlt }]}>
            <TextInput
              value={text}
              onChangeText={setText}
              placeholder={t('ask.placeholder')}
              placeholderTextColor={colors.textMuted}
              accessibilityLabel={t('ask.placeholder')}
              multiline
              maxLength={MAX_LENGTH}
              style={[styles.input, { color: colors.text, textAlign: isArabicScript(text) || (!text && lang === 'ar') ? 'right' : 'left' }]}
            />
            <Pressable
              onPress={() => submit(text)}
              disabled={!canSend}
              accessibilityRole="button"
              accessibilityLabel={t('ask.send')}
              accessibilityState={{ disabled: !canSend }}
              style={[styles.iconButton, { opacity: canSend ? 1 : 0.35 }]}>
              <Icon name="arrow-up-circle" size={34} color="primary" />
            </Pressable>
          </View>
          <Text variant="caption" color="textMuted" align="center">
            {t('ask.notice')}
          </Text>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

function Examples({ onPick }: { onPick: (question: string) => void }) {
  const { t } = useI18n();
  return (
    <View style={styles.examples}>
      <Text color="textMuted">{t('ask.intro')}</Text>
      {EXAMPLES.map((key) => (
        <Card key={key} onPress={() => onPick(t(key))}>
          <Text>{t(key)}</Text>
        </Card>
      ))}
    </View>
  );
}

function Bubble({ text }: { text: string }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.bubble, { backgroundColor: colors.primaryMuted }]}>
      <Text style={{ writingDirection: isArabicScript(text) ? 'rtl' : 'ltr' }}>{text}</Text>
    </View>
  );
}

function TurnView({ turn }: { turn: Turn }) {
  const { t } = useI18n();
  const markReported = useAskStore((s) => s.markReported);
  const send = useMutation({
    mutationFn: () => report(turn),
    networkMode: 'always',
    onSuccess: () => markReported(turn.id),
    onError: () => Alert.alert(t('ask.reportFailed')),
  });
  const confirm = () =>
    Alert.alert(t('ask.reportTitle'), t('ask.reportBody'), [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('ask.report'), onPress: () => send.mutate() },
    ]);
  return (
    <View style={styles.turn}>
      <Bubble text={turn.question} />
      <AnswerView answer={turn.answer} />
      {turn.answer.status === 'none' ? null : (
        <Pressable onPress={confirm} disabled={turn.reported || send.isPending} accessibilityRole="button" style={styles.report}>
          <Icon name={turn.reported ? 'checkmark' : 'flag-outline'} size={15} color="textMuted" />
          <Text variant="caption" color="textMuted">
            {t(turn.reported ? 'ask.reported' : 'ask.report')}
          </Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  welcome: { width: '100%', maxWidth: 720, alignSelf: 'center', padding: spacing.xl, gap: spacing.xl },
  point: { flexDirection: 'row', gap: spacing.md },
  list: { width: '100%', maxWidth: 720, alignSelf: 'center', padding: spacing.lg },
  examples: { gap: spacing.md },
  turn: { gap: spacing.md },
  pending: { gap: spacing.md, paddingTop: spacing.xl },
  searching: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  bubble: { alignSelf: 'flex-end', maxWidth: '88%', borderRadius: radius.lg, paddingHorizontal: spacing.md, paddingVertical: spacing.sm },
  report: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, minHeight: MIN_TOUCH, alignSelf: 'flex-start' },
  composer: { borderTopWidth: StyleSheet.hairlineWidth, paddingHorizontal: spacing.lg, paddingTop: spacing.sm, gap: spacing.xs },
  inputRow: { flexDirection: 'row', alignItems: 'flex-end', borderRadius: radius.lg, paddingStart: spacing.md },
  input: { flex: 1, minHeight: MIN_TOUCH, maxHeight: 130, fontSize: 16, paddingVertical: 11 },
  iconButton: { width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' },
});
