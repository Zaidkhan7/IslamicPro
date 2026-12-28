import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useI18n } from '@/i18n';
import { radius, spacing, useTheme } from '@/theme';
import { Button, Card, ListRow, Text } from '@/ui';

interface Props {
  /** Name of the surah or para; null hides the sheet. */
  title: string | null;
  onSelect: (withTranslation: boolean) => void;
  onClose: () => void;
}

/** Asks whether to read with or without the translation. */
export function ReadingModeSheet({ title, onSelect, onClose }: Props) {
  const { colors } = useTheme();
  const { t, isRTL } = useI18n();
  const insets = useSafeAreaInsets();

  return (
    <Modal visible={title !== null} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent navigationBarTranslucent>
      {/* A Modal renders outside the app tree, so the layout direction is set again here. */}
      <View style={[styles.fill, { direction: isRTL ? 'rtl' : 'ltr' }]}>
        <Pressable
          style={[StyleSheet.absoluteFill, { backgroundColor: colors.overlay }]}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel={t('common.close')}
        />
        <View accessibilityViewIsModal style={[styles.sheet, { backgroundColor: colors.background, paddingBottom: insets.bottom + spacing.lg }]}>
          <View style={{ gap: spacing.xs }}>
            <Text variant="heading" accessibilityRole="header">
              {title}
            </Text>
            <Text color="textMuted">{t('quran.modeQuestion')}</Text>
          </View>
          <Card padded={false}>
            <ListRow icon="language-outline" title={t('quran.withTranslation')} subtitle={t('quran.withTranslationHint')} onPress={() => onSelect(true)} />
          </Card>
          <Card padded={false}>
            <ListRow icon="book-outline" title={t('quran.arabicOnly')} subtitle={t('quran.arabicOnlyHint')} onPress={() => onSelect(false)} />
          </Card>
          <Button label={t('common.cancel')} variant="ghost" onPress={onClose} />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, justifyContent: 'flex-end' },
  sheet: {
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    paddingTop: spacing.xl,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
  },
});
