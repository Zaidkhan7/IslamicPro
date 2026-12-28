import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { useI18n } from '@/i18n';
import { MIN_TOUCH, radius, spacing, useTheme } from '@/theme';
import { Icon, Text, type IconName } from '@/ui';

import { locateAyah } from '../quran';
import { useQuranSettings } from '../store';
import { ReciterAvatar } from './ReciterAvatar';
import { getReciter } from './reciters';
import type { Recitation } from './useRecitation';

interface Props {
  recitation: Recitation;
  /** Where playing starts when nothing is being recited: the ayah or page on show. */
  startAt: number;
  onChooseReciter: () => void;
}

/** Play and pause the recitation, see which ayah is recited, and change the reciter. */
export function AudioBar({ recitation, startAt, onChooseReciter }: Props) {
  const { t, isRTL } = useI18n();
  const { colors } = useTheme();
  const reciter = getReciter(useQuranSettings((s) => s.reciter));
  const { index, playing, loading, failed } = recitation;

  const status = failed
    ? t('recitation.failed')
    : index !== null
      ? t('recitation.reciting', { ayah: `${locateAyah(index).surah.number}:${locateAyah(index).ayah}` })
      : t('recitation.listen');

  return (
    <View style={[styles.bar, { backgroundColor: colors.surfaceAlt }]}>
      {loading ? (
        <View style={styles.button}>
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : (
        <BarButton
          icon={playing ? 'pause-circle' : 'play-circle'}
          size={34}
          label={playing ? t('recitation.pause') : t('recitation.play')}
          onPress={() => (playing ? recitation.pause() : recitation.play(index ?? startAt))}
        />
      )}
      <Pressable
        onPress={onChooseReciter}
        accessibilityRole="button"
        accessibilityLabel={`${t('recitation.reciter')}: ${reciter.name}`}
        accessibilityHint={t('recitation.changeReciter')}
        style={styles.info}>
        <Text variant="caption" numberOfLines={1} style={styles.name}>
          {isRTL ? reciter.arabic : reciter.name}
          {reciter.style ? ` · ${t(`recitation.style.${reciter.style}`)}` : ''}
        </Text>
        <Text variant="caption" color={failed ? 'danger' : 'textMuted'} numberOfLines={1}>
          {status}
        </Text>
      </Pressable>
      {index !== null ? <BarButton icon="stop-circle-outline" size={26} label={t('recitation.stop')} onPress={recitation.stop} /> : null}
      <Pressable
        onPress={onChooseReciter}
        accessibilityRole="button"
        accessibilityLabel={t('recitation.changeReciter')}
        style={({ pressed }) => [styles.button, { opacity: pressed ? 0.6 : 1 }]}>
        <ReciterAvatar reciter={reciter} size={38} />
      </Pressable>
    </View>
  );
}

function BarButton({ icon, size, label, onPress }: { icon: IconName; size: number; label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={({ pressed }) => [styles.button, { opacity: pressed ? 0.6 : 1 }]}>
      <Icon name={icon} size={size} color="primary" />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', borderRadius: radius.lg, paddingHorizontal: spacing.xs, minHeight: MIN_TOUCH + 4 },
  button: { width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' },
  info: { flex: 1, justifyContent: 'center', minHeight: MIN_TOUCH },
  name: { fontWeight: '700' },
});
