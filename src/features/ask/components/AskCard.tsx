import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { useI18n } from '@/i18n';
import { spacing } from '@/theme';
import { Card, Icon, Text } from '@/ui';

/** Way into AI Deen from the home screen. */
export function AskCard() {
  const { t } = useI18n();
  return (
    <Card onPress={() => router.push('/ask')} tone="alt" accessibilityLabel={`${t('ask.title')}. ${t('ask.homeHint')}`}>
      <View style={styles.row}>
        <Icon name="chatbubbles" size={30} color="primary" />
        <View style={styles.texts}>
          <Text variant="bodyStrong">{t('ask.title')}</Text>
          <Text variant="caption" color="textMuted">
            {t('ask.homeHint')}
          </Text>
        </View>
        <Icon name="chevron-forward" size={18} color="accent" />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  texts: { flex: 1, gap: 2 },
});
