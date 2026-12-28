import { REVIEW_STATUS } from '@/content/hajj/guides';
import { useI18n } from '@/i18n';
import { spacing } from '@/theme';
import { Card, Icon, Text } from '@/ui';

/** Shown until a scholar has approved the guides. */
export function ReviewNotice() {
  const { t } = useI18n();
  return (
    <Card tone="accent" style={{ flexDirection: 'row', gap: spacing.sm }}>
      <Icon name="ribbon-outline" color="accent" />
      <Text variant="caption" style={{ flex: 1 }}>
        {t('hajj.schools')}
        {REVIEW_STATUS === 'pending' ? ` ${t('adhkar.reviewNotice')}` : ''}
      </Text>
    </Card>
  );
}
