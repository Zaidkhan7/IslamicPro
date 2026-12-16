import type { HighLatitudeSetting } from '@/features/prayer/engine';
import { PRAYERS } from '@/features/prayer/engine';
import { METHOD_IDS, METHODS } from '@/features/prayer/methods';
import { usePrayerSettings } from '@/features/prayer/store';
import { useSettings } from '@/features/settings/store';
import { useI18n } from '@/i18n';
import { Button, Divider, ListRow, Screen, Section, SegmentedControl, Stepper } from '@/ui';
import { View } from 'react-native';

const HIGH_LAT: HighLatitudeSetting[] = ['auto', 'middleofthenight', 'seventhofthenight', 'twilightangle'];
const HIGH_LAT_KEY = {
  auto: 'prayerSettings.auto',
  middleofthenight: 'prayerSettings.middleOfTheNight',
  seventhofthenight: 'prayerSettings.seventhOfTheNight',
  twilightangle: 'prayerSettings.twilightAngle',
} as const;

export default function PrayerSettingsScreen() {
  const { t } = useI18n();
  const s = usePrayerSettings();
  const advanced = useSettings((st) => st.advancedMode);

  return (
    <Screen edgeTop={false}>
      <Section title={t('prayerSettings.asr')}>
        <View style={{ padding: 12 }}>
          <SegmentedControl
            accessibilityLabel={t('prayerSettings.asr')}
            value={s.madhab}
            onChange={s.setMadhab}
            options={[
              { value: 'shafi', label: t('prayerSettings.asrShafi') },
              { value: 'hanafi', label: t('prayerSettings.asrHanafi') },
            ]}
          />
        </View>
      </Section>

      <Section title={t('prayerSettings.method')} footer={t('prayerSettings.methodHint')}>
        {METHOD_IDS.map((id, i) => (
          <View key={id}>
            {i > 0 ? <Divider /> : null}
            <ListRow
              title={METHODS[id].label}
              subtitle={advanced ? METHODS[id].detail : undefined}
              selected={s.method === id}
              onPress={() => s.setMethod(id)}
            />
          </View>
        ))}
      </Section>

      {advanced ? (
        <>
          <Section title={t('prayerSettings.highLatitude')}>
            {HIGH_LAT.map((rule, i) => (
              <View key={rule}>
                {i > 0 ? <Divider /> : null}
                <ListRow title={t(HIGH_LAT_KEY[rule])} selected={s.highLatitudeRule === rule} onPress={() => s.setHighLatitudeRule(rule)} />
              </View>
            ))}
          </Section>

          <Section title={t('prayerSettings.adjustments')} footer={t('prayerSettings.adjustmentsHint')}>
            {PRAYERS.map((p, i) => (
              <View key={p}>
                {i > 0 ? <Divider /> : null}
                <ListRow
                  title={t(`prayers.${p}`)}
                  right={
                    <Stepper
                      value={s.adjustments[p]}
                      onChange={(v) => s.setAdjustment(p, v)}
                      min={-60}
                      max={60}
                      format={(v) => (v > 0 ? `+${v}` : String(v))}
                      accessibilityLabel={`${t(`prayers.${p}`)} ${t('prayerSettings.adjustments')}`}
                    />
                  }
                />
              </View>
            ))}
          </Section>
          <Button label={t('prayerSettings.resetAdjustments')} variant="ghost" onPress={s.resetAdjustments} />
        </>
      ) : (
        <Section footer={t('prayerSettings.advancedOnly')} card={false}>
          {null}
        </Section>
      )}
    </Screen>
  );
}
