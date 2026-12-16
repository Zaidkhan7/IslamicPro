import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { FEATURES, type Phase } from '@/features/registry';
import { useI18n } from '@/i18n';
import { radius, spacing, useTheme } from '@/theme';
import { Card, Icon, Screen, Text } from '@/ui';

const PHASES: Phase[] = ['MVP', 'Phase 2', 'Phase 3'];

export default function DiscoverScreen() {
  const { t } = useI18n();
  const { colors } = useTheme();
  const phaseLabel = (p: Phase) => (p === 'MVP' ? t('discover.available') : p === 'Phase 2' ? t('discover.phase2') : t('discover.phase3'));

  return (
    <Screen title={t('discover.title')} subtitle={t('discover.subtitle')}>
      {PHASES.map((phase) => (
        <View key={phase} style={{ gap: spacing.sm }}>
          <Text variant="label" color="textMuted" style={{ textTransform: 'uppercase' }} accessibilityRole="header">
            {phaseLabel(phase)}
          </Text>
          <View style={styles.grid}>
            {FEATURES.filter((f) => f.phase === phase && f.id !== 'home').map((f) => {
              const enabled = f.status !== 'planned' && !!f.href;
              return (
                <Card
                  key={f.id}
                  style={[styles.tile, !enabled && { opacity: 0.6 }]}
                  onPress={enabled ? () => router.push(f.href!) : undefined}
                  accessibilityLabel={enabled ? f.title : `${f.title}, ${t('common.comingSoon')}`}>
                  <View style={[styles.icon, { backgroundColor: enabled ? colors.primaryMuted : colors.surfaceAlt }]}>
                    <Icon name={f.icon} color={enabled ? 'primary' : 'textMuted'} />
                  </View>
                  <Text variant="bodyStrong" numberOfLines={2}>
                    {f.title}
                  </Text>
                  {!enabled ? (
                    <Text variant="caption" color="textMuted">
                      {t('common.comingSoon')}
                    </Text>
                  ) : null}
                </Card>
              );
            })}
          </View>
        </View>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  tile: { flexBasis: '47%', flexGrow: 1, gap: spacing.sm, minHeight: 116 },
  icon: { width: 40, height: 40, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
});
