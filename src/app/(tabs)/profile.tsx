import { router } from 'expo-router';
import { Switch, View } from 'react-native';

import { useSettings } from '@/features/settings/store';
import { isSupabaseConfigured } from '@/lib/supabase';
import { LANGUAGES, useI18n, type LanguageCode } from '@/i18n';
import { spacing, useTheme } from '@/theme';
import { Divider, ListRow, Screen, Section, SegmentedControl, Stepper, Text } from '@/ui';

export default function ProfileScreen() {
  const { t } = useI18n();
  const { colors } = useTheme();
  const s = useSettings();

  return (
    <Screen title={t('profile.title')}>
      <Section title={t('profile.appearance')}>
        <View style={{ padding: spacing.md, gap: spacing.sm }}>
          <Text variant="caption" color="textMuted">
            {t('profile.theme')}
          </Text>
          <SegmentedControl
            accessibilityLabel={t('profile.theme')}
            value={s.themeMode}
            onChange={s.setThemeMode}
            options={[
              { value: 'system', label: t('profile.themeSystem') },
              { value: 'light', label: t('profile.themeLight') },
              { value: 'dark', label: t('profile.themeDark') },
            ]}
          />
        </View>
        <Divider />
        <ListRow
          title={t('profile.textSize')}
          right={
            <Stepper
              value={s.textScale}
              min={0.85}
              max={1.6}
              step={0.15}
              onChange={s.setTextScale}
              format={(v) => `${Math.round(v * 100)}%`}
              accessibilityLabel={t('profile.textSize')}
            />
          }
        />
        <Divider />
        <ListRow
          title={t('profile.arabicTextSize')}
          right={
            <Stepper
              value={s.arabicTextScale}
              min={0.85}
              max={2}
              step={0.15}
              onChange={s.setArabicTextScale}
              format={(v) => `${Math.round(v * 100)}%`}
              accessibilityLabel={t('profile.arabicTextSize')}
            />
          }
        />
        <Divider />
        <ListRow
          title={t('profile.haptics')}
          right={
            <Switch
              value={s.hapticsEnabled}
              onValueChange={s.setHapticsEnabled}
              trackColor={{ true: colors.primary }}
              accessibilityLabel={t('profile.haptics')}
            />
          }
        />
      </Section>

      <Section title={t('profile.language')}>
        <ListRow title={t('profile.deviceLanguage')} selected={s.language === null} onPress={() => s.setLanguage(null)} />
        {(Object.keys(LANGUAGES) as LanguageCode[]).map((code) => (
          <View key={code}>
            <Divider />
            <ListRow
              title={LANGUAGES[code].nativeLabel}
              subtitle={LANGUAGES[code].label}
              selected={s.language === code}
              onPress={() => s.setLanguage(code)}
            />
          </View>
        ))}
      </Section>

      <Section title={t('prayerSettings.title')}>
        <ListRow icon="location-outline" title={t('location.title')} onPress={() => router.push('/location')} />
        <Divider />
        <ListRow icon="calculator-outline" title={t('prayerSettings.method')} onPress={() => router.push('/settings/prayer')} />
        <Divider />
        <ListRow icon="language-outline" title={t('translations.title')} onPress={() => router.push('/quran/translations')} />
        <Divider />
        <ListRow icon="notifications-outline" title={t('notifications.title')} onPress={() => router.push('/settings/notifications')} />
        <Divider />
        <ListRow
          title={t('profile.advancedMode')}
          subtitle={t('profile.advancedHint')}
          right={
            <Switch
              value={s.advancedMode}
              onValueChange={s.setAdvancedMode}
              trackColor={{ true: colors.primary }}
              accessibilityLabel={t('profile.advancedMode')}
            />
          }
        />
        <Divider />
        <ListRow
          title={t('profile.hijriAdjust')}
          right={
            <Stepper
              value={s.hijriAdjustment}
              min={-2}
              max={2}
              onChange={s.setHijriAdjustment}
              format={(v) => (v > 0 ? `+${v}` : String(v))}
              accessibilityLabel={t('profile.hijriAdjust')}
            />
          }
        />
      </Section>

      <Section title={t('profile.account')} footer={isSupabaseConfigured ? undefined : t('profile.syncUnavailable')}>
        <ListRow icon="cloud-upload-outline" title={t('profile.signIn')} disabled subtitle={t('common.comingSoon')} />
      </Section>

      <Section title={t('profile.privacy')} footer={t('profile.privacyBody')}>
        <ListRow icon="information-circle-outline" title={t('profile.about')} onPress={() => router.push('/about')} />
      </Section>
    </Screen>
  );
}
