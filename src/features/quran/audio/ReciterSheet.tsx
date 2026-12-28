import { openBrowserAsync } from 'expo-web-browser';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useI18n } from '@/i18n';
import { radius, spacing, useTheme } from '@/theme';
import { Button, Card, Divider, ListRow, Text } from '@/ui';

import { useQuranSettings } from '../store';
import { RECITER_PHOTOS } from './photos';
import { ReciterAvatar } from './ReciterAvatar';
import { RECITERS } from './reciters';

/** Lists the reciters to choose from. */
export function ReciterSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { colors } = useTheme();
  const { t, isRTL } = useI18n();
  const insets = useSafeAreaInsets();
  const selected = useQuranSettings((s) => s.reciter);
  const setReciter = useQuranSettings((s) => s.setReciter);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent navigationBarTranslucent>
      {/* A Modal renders outside the app tree, so the layout direction is set again here. */}
      <View style={[styles.fill, { direction: isRTL ? 'rtl' : 'ltr' }]}>
        <Pressable
          style={[StyleSheet.absoluteFill, { backgroundColor: colors.overlay }]}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel={t('common.close')}
        />
        <View accessibilityViewIsModal style={[styles.sheet, { backgroundColor: colors.background, paddingBottom: insets.bottom + spacing.md }]}>
          <View style={{ gap: spacing.xs }}>
            <Text variant="heading" accessibilityRole="header">
              {t('recitation.reciter')}
            </Text>
            <Text variant="caption" color="textMuted">
              {t('recitation.streamNote')}
            </Text>
          </View>
          <ScrollView style={styles.list}>
            <Card padded={false}>
              {RECITERS.map((r, i) => (
                <View key={r.id}>
                  {i > 0 ? <Divider /> : null}
                  <ListRow
                    left={<ReciterAvatar reciter={r} />}
                    title={isRTL ? r.arabic : r.name}
                    subtitle={[isRTL ? r.name : r.arabic, r.style ? t(`recitation.style.${r.style}`) : null].filter(Boolean).join(' · ')}
                    selected={r.id === selected}
                    onPress={() => {
                      setReciter(r.id);
                      onClose();
                    }}
                  />
                </View>
              ))}
            </Card>
            <View style={styles.credits}>
              <Text variant="caption" color="textMuted">
                {t('recitation.photoCredits')}
              </Text>
              {Object.values(RECITER_PHOTOS).map((p) => (
                <Text key={p.source} variant="caption" color="textMuted" accessibilityRole="link" onPress={() => void openBrowserAsync(p.source)}>
                  {`${p.name}: ${p.credit} · ${p.licence}`}
                </Text>
              ))}
            </View>
          </ScrollView>
          <Button label={t('common.close')} variant="ghost" onPress={onClose} />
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
    maxHeight: '85%',
    alignSelf: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    paddingTop: spacing.xl,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
  },
  list: { flexGrow: 0, flexShrink: 1 },
  credits: { gap: spacing.xs, padding: spacing.md },
});
