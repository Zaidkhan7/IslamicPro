import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { duasOf, getGuide } from '@/content/hajj/guides';
import { ReviewNotice } from '@/features/hajj/components/ReviewNotice';
import { DuaCard } from '@/features/hajj/components/SourceCards';
import { useHajjProgress } from '@/features/hajj/store';
import { useI18n } from '@/i18n';
import { haptics } from '@/lib/haptics';
import { MIN_TOUCH, spacing, useTheme } from '@/theme';
import { Button, Card, Divider, Icon, MessageState, Screen, SegmentedControl, Text } from '@/ui';

/** One guide: its steps in order, or all of its duas together. */
export default function GuideScreen() {
  const guide = getGuide(useLocalSearchParams<{ guide: string }>().guide);
  const { t, lang } = useI18n();
  const { colors } = useTheme();
  const [tab, setTab] = useState<'steps' | 'duas'>('steps');
  const { done, toggle, reset } = useHajjProgress();

  if (!guide) return <MessageState icon="alert-circle-outline" title={t('common.error')} />;
  const completed = done[guide.id];

  return (
    <Screen edgeTop={false}>
      <Stack.Screen options={{ title: guide.title[lang === 'ar' ? 'ar' : 'en'] }} />
      <SegmentedControl
        options={[
          { value: 'steps', label: t('hajj.steps') },
          { value: 'duas', label: t('hajj.duas') },
        ]}
        value={tab}
        onChange={setTab}
        accessibilityLabel={t('hajj.view')}
      />
      {tab === 'duas' ? (
        duasOf(guide).map((id) => <DuaCard key={id} id={id} />)
      ) : (
        <>
          <Card padded={false}>
            {guide.steps.map((step, i) => {
              const isDone = completed.includes(step.id);
              const title = step.title[lang === 'ar' ? 'ar' : 'en'];
              return (
                <View key={step.id}>
                  {i > 0 ? <Divider /> : null}
                  <View style={styles.row}>
                    <Pressable
                      onPress={() => {
                        haptics.select();
                        toggle(guide.id, step.id);
                      }}
                      style={styles.check}
                      accessibilityRole="checkbox"
                      accessibilityState={{ checked: isDone }}
                      accessibilityLabel={title}>
                      <View style={[styles.number, { borderColor: colors.primary, backgroundColor: isDone ? colors.primary : 'transparent' }]}>
                        {isDone ? (
                          <Icon name="checkmark" size={18} color="onPrimary" />
                        ) : (
                          <Text variant="caption" color="primary" maxFontSizeMultiplier={1.2} style={{ fontWeight: '700' }}>
                            {i + 1}
                          </Text>
                        )}
                      </View>
                    </Pressable>
                    <Pressable
                      onPress={() => router.push({ pathname: '/hajj/[guide]/[step]', params: { guide: guide.id, step: step.id } })}
                      accessibilityRole="button"
                      style={({ pressed }) => [styles.open, pressed && { opacity: 0.6 }]}>
                      <View style={{ flex: 1 }}>
                        <Text variant="bodyStrong">{title}</Text>
                        <Text variant="caption" color="textMuted" style={{ writingDirection: 'ltr' }}>
                          {step.when}
                        </Text>
                      </View>
                      {step.scene ? <Icon name="play-circle-outline" size={20} color="accent" /> : null}
                      <Icon name="chevron-forward" size={18} color="textMuted" />
                    </Pressable>
                  </View>
                </View>
              );
            })}
          </Card>
          {completed.length ? <Button label={t('hajj.startOver')} variant="ghost" icon="refresh" onPress={() => reset(guide.id)} /> : null}
        </>
      )}
      <ReviewNotice />
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', minHeight: MIN_TOUCH + 16 },
  check: { width: 60, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center' },
  number: { width: 32, height: 32, borderRadius: 16, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  open: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.sm, paddingEnd: spacing.md },
});
