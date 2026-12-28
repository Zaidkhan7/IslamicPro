import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { GUIDES } from '@/content/hajj/guides';
import { ReviewNotice } from '@/features/hajj/components/ReviewNotice';
import { useHajjProgress } from '@/features/hajj/store';
import { useI18n } from '@/i18n';
import { palette, radius, spacing, useTheme } from '@/theme';
import { HeroBackground, Icon, Kaaba, Screen, Text, Card } from '@/ui';

/** Choose between the Umrah and Hajj guides. */
export default function HajjIndex() {
  const { t, lang } = useI18n();
  const { colors } = useTheme();
  const done = useHajjProgress((s) => s.done);

  return (
    <Screen edgeTop={false}>
      {[GUIDES.umrah, GUIDES.hajj].map((guide) => (
        <Card
          key={guide.id}
          onPress={() => router.push({ pathname: '/hajj/[guide]', params: { guide: guide.id } })}
          style={{ backgroundColor: colors.heroTo }}>
          <HeroBackground />
          <View style={styles.row}>
            <Kaaba size={64} gold={palette.gold500} />
            <View style={styles.texts}>
              <Text variant="title" style={{ color: colors.heroText }}>
                {guide.title[lang === 'ar' ? 'ar' : 'en']}
              </Text>
              <Text variant="caption" style={{ color: colors.heroMuted, writingDirection: 'ltr' }}>
                {guide.summary}
              </Text>
              <Text variant="caption" style={{ color: palette.gold300, fontWeight: '600' }}>
                {t('hajj.progress', { done: done[guide.id].length, total: guide.steps.length })}
              </Text>
            </View>
            <Icon name="chevron-forward" size={20} rawColor={colors.heroText} />
          </View>
          <View style={styles.track}>
            <View style={[styles.bar, { width: `${(done[guide.id].length / guide.steps.length) * 100}%` }]} />
          </View>
        </Card>
      ))}
      <ReviewNotice />
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  texts: { flex: 1, gap: spacing.xs },
  track: { height: 5, marginTop: spacing.md, borderRadius: radius.pill, overflow: 'hidden', backgroundColor: 'rgba(255,255,255,0.22)' },
  bar: { height: '100%', borderRadius: radius.pill, backgroundColor: palette.gold300 },
});
