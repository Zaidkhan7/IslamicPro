import { router, Stack, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { getGuide } from '@/content/hajj/guides';
import { ReviewNotice } from '@/features/hajj/components/ReviewNotice';
import { RiteAnimation } from '@/features/hajj/components/RiteAnimation';
import { DuaCard, HadithCard } from '@/features/hajj/components/SourceCards';
import { useHajjProgress } from '@/features/hajj/store';
import { useI18n } from '@/i18n';
import { spacing, useTheme } from '@/theme';
import { Button, Card, Icon, MessageState, Screen, Section, Text } from '@/ui';

const LTR = { flex: 1, writingDirection: 'ltr' } as const;

/** One step: what to do, how it looks, what to recite and the hadith behind it. */
export default function GuideStepScreen() {
  const params = useLocalSearchParams<{ guide: string; step: string }>();
  const { t, lang } = useI18n();
  const { colors } = useTheme();
  const { done, toggle } = useHajjProgress();
  const guide = getGuide(params.guide);
  const index = guide?.steps.findIndex((s) => s.id === params.step) ?? -1;

  if (!guide || index < 0) return <MessageState icon="alert-circle-outline" title={t('common.error')} />;

  const step = guide.steps[index];
  const next = guide.steps[index + 1];
  const isDone = done[guide.id].includes(step.id);

  const go = (id: string) => router.replace({ pathname: '/hajj/[guide]/[step]', params: { guide: guide.id, step: id } });
  const finish = () => {
    if (!isDone) toggle(guide.id, step.id);
    if (next) go(next.id);
    else router.back();
  };

  return (
    // The key resets the scroll position when moving between steps.
    <Screen key={step.id} edgeTop={false}>
      <Stack.Screen options={{ title: t('hajj.stepOf', { step: index + 1, total: guide.steps.length }) }} />
      <View style={{ gap: spacing.xs }}>
        <Text variant="title" accessibilityRole="header">
          {step.title[lang === 'ar' ? 'ar' : 'en']}
        </Text>
        <View style={styles.line}>
          <Icon name="time-outline" size={16} color="textMuted" />
          <Text variant="caption" color="textMuted" style={LTR}>
            {step.when}
          </Text>
        </View>
      </View>

      {step.scene && step.sceneCaption ? <RiteAnimation scene={step.scene} caption={step.sceneCaption} /> : null}

      <Section title={t('hajj.whatToDo')} card={false}>
        <Card style={{ gap: spacing.md }}>
          {step.actions.map((action, i) => (
            <View key={action} style={styles.line}>
              <View style={[styles.bullet, { backgroundColor: colors.primaryMuted }]}>
                <Text variant="caption" color="primary" maxFontSizeMultiplier={1.2} style={{ fontWeight: '700' }}>
                  {i + 1}
                </Text>
              </View>
              <Text style={LTR}>{action}</Text>
            </View>
          ))}
          {step.id === 'umrah-first' ? (
            <Button label={t('hajj.openUmrah')} variant="secondary" onPress={() => router.push({ pathname: '/hajj/[guide]', params: { guide: 'umrah' } })} />
          ) : null}
        </Card>
      </Section>

      {step.notes?.map((note) => (
        <Card key={note} tone="alt" style={styles.line}>
          <Icon name="information-circle-outline" size={20} color="primary" />
          <Text variant="caption" style={LTR}>
            {note}
          </Text>
        </Card>
      ))}

      {step.duas.length ? (
        <Section title={t('hajj.toRecite')} card={false}>
          {step.duas.map((id) => (
            <DuaCard key={id} id={id} />
          ))}
        </Section>
      ) : null}

      <Section title={t('hajj.hadith')} card={false}>
        {step.hadith.map((id) => (
          <HadithCard key={id} id={id} />
        ))}
      </Section>

      <View style={{ gap: spacing.sm }}>
        <Button label={next ? t('hajj.doneNext') : t('hajj.finish')} icon="checkmark" onPress={finish} fullWidth />
        {index > 0 ? <Button label={t('hajj.previous')} variant="ghost" onPress={() => go(guide.steps[index - 1].id)} fullWidth /> : null}
      </View>
      <ReviewNotice />
    </Screen>
  );
}

const styles = StyleSheet.create({
  line: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  bullet: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
});
