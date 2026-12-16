import { useMemo } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { AMOUNT_FIELDS, useZakatForm } from '@/features/zakat/store';
import { calculateZakat, KARATS, parseAmount } from '@/features/zakat/zakat';
import { useI18n } from '@/i18n';
import { MIN_TOUCH, radius, spacing, useTheme } from '@/theme';
import { Button, Card, Divider, ListRow, Screen, Section, SegmentedControl, Text } from '@/ui';
import { NumberField } from '@/ui/NumberField';

export default function ZakatScreen() {
  const { t, locale } = useI18n();
  const { colors } = useTheme();
  const f = useZakatForm();

  const money = useMemo(() => {
    try {
      return new Intl.NumberFormat(locale, { style: 'currency', currency: f.currency, maximumFractionDigits: 2 });
    } catch {
      return new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });
    }
  }, [locale, f.currency]);

  const result = calculateZakat({
    goldGrams: parseAmount(f.goldGrams),
    goldKarat: f.goldKarat,
    goldPricePerGram: parseAmount(f.goldPrice),
    silverGrams: parseAmount(f.silverGrams),
    silverPricePerGram: parseAmount(f.silverPrice),
    cash: parseAmount(f.amounts.cash),
    bank: parseAmount(f.amounts.bank),
    investments: parseAmount(f.amounts.investments),
    businessAssets: parseAmount(f.amounts.businessAssets),
    receivables: parseAmount(f.amounts.receivables),
    otherAssets: parseAmount(f.amounts.otherAssets),
    liabilities: parseAmount(f.amounts.liabilities),
    nisabBasis: f.nisabBasis,
    nisabGoldGrams: parseAmount(f.nisabGoldGrams),
    nisabSilverGrams: parseAmount(f.nisabSilverGrams),
  });

  return (
    <Screen edgeTop={false}>
      <Section title={t('zakat.currency')}>
        <View style={styles.currencyRow}>
          <Text style={{ flex: 1 }}>{t('zakat.currency')}</Text>
          <TextInput
            value={f.currency}
            onChangeText={(v) => f.set({ currency: v.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 3) })}
            autoCapitalize="characters"
            maxLength={3}
            accessibilityLabel={t('zakat.currency')}
            style={[styles.currency, { color: colors.text, backgroundColor: colors.surfaceAlt }]}
          />
        </View>
      </Section>

      <Section title={t('zakat.metals')} footer={t('zakat.livePricesNote')}>
        <NumberField label={t('zakat.goldWeight')} value={f.goldGrams} onChangeText={(v) => f.set({ goldGrams: v })} suffix="g" />
        <View style={{ paddingHorizontal: spacing.lg, paddingBottom: spacing.sm, gap: spacing.xs }}>
          <Text variant="caption" color="textMuted">
            {t('zakat.karat')}
          </Text>
          <SegmentedControl
            accessibilityLabel={t('zakat.karat')}
            value={f.goldKarat}
            onChange={(goldKarat) => f.set({ goldKarat })}
            options={KARATS.map((k) => ({ value: k, label: `${k}k` }))}
          />
        </View>
        <NumberField label={t('zakat.goldPrice')} value={f.goldPrice} onChangeText={(v) => f.set({ goldPrice: v })} suffix={f.currency} />
        <Divider />
        <NumberField label={t('zakat.silverWeight')} value={f.silverGrams} onChangeText={(v) => f.set({ silverGrams: v })} suffix="g" />
        <NumberField label={t('zakat.silverPrice')} value={f.silverPrice} onChangeText={(v) => f.set({ silverPrice: v })} suffix={f.currency} />
      </Section>

      <Section title={t('zakat.wealth')}>
        {AMOUNT_FIELDS.map((field, i) => (
          <View key={field}>
            {i > 0 ? <Divider /> : null}
            <NumberField label={t(`zakat.field.${field}`)} value={f.amounts[field]} onChangeText={(v) => f.setAmount(field, v)} suffix={f.currency} />
          </View>
        ))}
      </Section>

      <Section title={t('zakat.nisab')} footer={t('zakat.nisabHint')}>
        <View style={{ padding: spacing.md }}>
          <SegmentedControl
            accessibilityLabel={t('zakat.basis')}
            value={f.nisabBasis}
            onChange={(nisabBasis) => f.set({ nisabBasis })}
            options={[
              { value: 'gold', label: t('zakat.gold') },
              { value: 'silver', label: t('zakat.silver') },
            ]}
          />
        </View>
        {f.nisabBasis === 'gold' ? (
          <NumberField label={t('zakat.nisabGrams')} value={f.nisabGoldGrams} onChangeText={(v) => f.set({ nisabGoldGrams: v })} suffix="g" />
        ) : (
          <NumberField label={t('zakat.nisabGrams')} value={f.nisabSilverGrams} onChangeText={(v) => f.set({ nisabSilverGrams: v })} suffix="g" />
        )}
      </Section>

      <Section title={t('zakat.result')}>
        <ListRow title={t('zakat.totalAssets')} value={money.format(result.totalAssets)} />
        <Divider />
        <ListRow title={t('zakat.net')} value={money.format(result.net)} />
        <Divider />
        <ListRow title={t('zakat.nisabValue')} value={result.nisabValue == null ? '—' : money.format(result.nisabValue)} />
        <Divider />
        <View style={styles.due} accessibilityLiveRegion="polite">
          {result.meetsNisab == null ? (
            <Text color="accent">{t('zakat.needPrice', { metal: f.nisabBasis === 'gold' ? t('zakat.gold') : t('zakat.silver') })}</Text>
          ) : result.meetsNisab ? (
            <>
              <Text variant="caption" color="textMuted">
                {t('zakat.due')}
              </Text>
              <Text variant="title" color="primary" tabular>
                {money.format(result.zakatDue)}
              </Text>
            </>
          ) : (
            <Text color="textMuted">{t('zakat.belowNisab')}</Text>
          )}
        </View>
      </Section>

      <Card tone="accent">
        <Text variant="caption">{t('zakat.disclaimer')}</Text>
      </Card>
      <Text variant="caption" color="textMuted" align="center">
        {t('zakat.privacy')}
      </Text>
      <Button label={t('zakat.clear')} variant="ghost" icon="trash-outline" onPress={f.clear} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  currencyRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.lg, paddingVertical: spacing.sm },
  currency: { width: 80, minHeight: MIN_TOUCH - 4, borderRadius: radius.md, textAlign: 'center', fontSize: 16, fontWeight: '600' },
  due: { padding: spacing.lg, gap: 2 },
});
