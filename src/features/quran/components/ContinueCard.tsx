import { Pressable, StyleSheet, View } from 'react-native';

import { useI18n } from '@/i18n';
import { haptics } from '@/lib/haptics';
import { palette, radius, spacing, useTheme } from '@/theme';
import { HeroBackground, Icon, Text } from '@/ui';

import { getSectionRange, locateAyah, pageOf, SURAHS } from '../quran';
import type { LastRead } from '../store';

interface Props {
  lastRead: LastRead | null;
  onPress: () => void;
}

/** Resumes the last surah or para; before any reading, invites the reader to begin with Al-Fatiha. */
export function ContinueCard({ lastRead, onPress }: Props) {
  const { colors } = useTheme();
  const { t, isRTL } = useI18n();

  const range = lastRead ? getSectionRange(lastRead.kind, lastRead.number) : null;
  const { surah, ayah } = lastRead ? locateAyah(lastRead.index) : { surah: SURAHS[0], ayah: 1 };
  const name = isRTL ? surah.arabic : surah.name;
  const title = lastRead?.kind === 'para' ? `${t('quran.paraNumber', { number: lastRead.number })} · ${name}` : name;
  const heading = lastRead ? t('quran.continueReading') : t('quran.startReading');
  const detail = t('quran.pageAyah', { page: pageOf(lastRead?.index ?? 0), ayah });
  const progress = lastRead && range ? (lastRead.index - range.start + 1) / (range.end - range.start) : 0;

  return (
    <Pressable
      onPress={() => {
        haptics.tap();
        onPress();
      }}
      accessibilityRole="button"
      accessibilityLabel={`${heading}: ${title}. ${detail}`}
      style={({ pressed }) => [styles.card, { backgroundColor: colors.heroTo }, pressed && { opacity: 0.92 }]}>
      <HeroBackground />
      <View style={styles.row}>
        <View style={styles.texts}>
          <Text variant="caption" style={{ color: colors.heroMuted, fontWeight: '600' }}>
            {heading}
          </Text>
          <Text variant="title" numberOfLines={1} style={{ color: colors.heroText, fontSize: 22, lineHeight: 30 }}>
            {title}
          </Text>
          <Text variant="caption" style={{ color: colors.heroMuted }}>
            {detail}
          </Text>
        </View>
        <View style={styles.play}>
          <Icon name="play" size={20} rawColor={palette.emerald900} />
        </View>
      </View>
      <View style={styles.track}>
        <View style={[styles.bar, { width: `${progress * 100}%` }]} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.lg, overflow: 'hidden', padding: spacing.lg, gap: spacing.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  texts: { flex: 1, gap: 2 },
  play: { width: 44, height: 44, borderRadius: 22, paddingStart: 3, alignItems: 'center', justifyContent: 'center', backgroundColor: palette.ivory },
  track: { height: 5, borderRadius: radius.pill, overflow: 'hidden', backgroundColor: 'rgba(255,255,255,0.22)' },
  bar: { height: '100%', borderRadius: radius.pill, backgroundColor: '#5FC48F' },
});
