import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { useI18n } from '@/i18n';
import { spacing, useTheme } from '@/theme';

import { Button } from './Button';
import { Icon, type IconName } from './Icon';
import { Text } from './Text';

export function LoadingState({ label }: { label?: string }) {
  const { colors } = useTheme();
  const { t } = useI18n();
  return (
    <View style={styles.wrap} accessibilityLiveRegion="polite">
      <ActivityIndicator color={colors.primary} />
      <Text color="textMuted">{label ?? t('common.loading')}</Text>
    </View>
  );
}

interface MessageProps {
  icon?: IconName;
  title: string;
  body?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function MessageState({ icon = 'information-circle-outline', title, body, actionLabel, onAction }: MessageProps) {
  return (
    <View style={styles.wrap}>
      <Icon name={icon} size={40} color="primary" />
      <Text variant="heading" align="center">
        {title}
      </Text>
      {body ? (
        <Text color="textMuted" align="center">
          {body}
        </Text>
      ) : null}
      {actionLabel && onAction ? <Button label={actionLabel} onPress={onAction} /> : null}
    </View>
  );
}

export function ErrorState({ message, onRetry }: { message?: string; onRetry?: () => void }) {
  const { t } = useI18n();
  return (
    <MessageState
      icon="alert-circle-outline"
      title={t('common.error')}
      body={message}
      actionLabel={onRetry ? t('common.retry') : undefined}
      onAction={onRetry}
    />
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', justifyContent: 'center', gap: spacing.md, padding: spacing.xl },
});
