import { useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated, { useAnimatedProps, useAnimatedStyle, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';

import { DHIKR } from '@/content/adhkar';
import { TARGET_OPTIONS, useTasbih } from '@/features/tasbih/store';
import { useI18n } from '@/i18n';
import { haptics } from '@/lib/haptics';
import { MIN_TOUCH, radius, spacing, useTheme } from '@/theme';
import { ArabicText, Button, Screen, SegmentedControl, Text } from '@/ui';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const TASBIH_IDS = ['subhanallah', 'alhamdulillah', 'allahuakbar', 'subhanallahi_wa_bihamdihi', 'astaghfirullah', 'la_hawla', 'tahlil'];

export default function TasbihScreen() {
  const { t } = useI18n();
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const params = useLocalSearchParams<{ dhikr?: string; target?: string }>();
  const { dhikrId, count, target, rounds, totals, increment, undo, reset, setTarget, selectDhikr } = useTasbih();

  // Deep link from adhkar: /tasbih?dhikr=id&target=33
  useEffect(() => {
    if (params.dhikr && DHIKR[params.dhikr] && params.dhikr !== useTasbih.getState().dhikrId) {
      selectDhikr(params.dhikr, params.target ? Number(params.target) : undefined);
    }
  }, [params.dhikr, params.target, selectDhikr]);

  const dhikr = DHIKR[dhikrId] ?? DHIKR.subhanallah;
  const size = Math.min(width - spacing.xl * 2, 300);
  const stroke = 10;
  const r = (size - stroke) / 2;
  const circumference = 2 * Math.PI * r;

  const progress = useSharedValue(target > 0 ? count / target : 0);
  const scale = useSharedValue(1);
  useEffect(() => {
    progress.set(withTiming(target > 0 ? count / target : 0, { duration: 180 }));
  }, [count, target, progress]);
  const ringProps = useAnimatedProps(() => ({ strokeDashoffset: circumference * (1 - progress.value) }));
  const pulse = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  const onTap = () => {
    const completed = increment();
    scale.set(withSequence(withTiming(0.96, { duration: 60 }), withTiming(1, { duration: 120 })));
    if (completed) haptics.success();
    else haptics.tap();
  };

  const confirmReset = () =>
    Alert.alert(t('tasbih.reset'), t('tasbih.resetConfirm'), [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('common.reset'), style: 'destructive', onPress: reset },
    ]);

  return (
    <Screen edgeTop={false}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.sm }}>
        {TASBIH_IDS.map((id) => {
          const selected = id === dhikrId;
          return (
            <Pressable
              key={id}
              onPress={() => {
                haptics.select();
                selectDhikr(id);
              }}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              accessibilityLabel={DHIKR[id].transliteration}
              style={[
                styles.chip,
                { borderColor: selected ? colors.primary : colors.border, backgroundColor: selected ? colors.primaryMuted : colors.surface },
              ]}>
              <ArabicText size={18} color={selected ? 'primary' : 'text'} numberOfLines={1} style={{ maxWidth: 220 }}>
                {DHIKR[id].arabic}
              </ArabicText>
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={styles.center}>
        <ArabicText size={30} align="center">
          {dhikr.arabic}
        </ArabicText>
        <Text color="textMuted" align="center">
          {dhikr.transliteration} — {dhikr.translation.en}
        </Text>
      </View>

      <Animated.View style={[styles.center, pulse]}>
        <Pressable
          onPress={onTap}
          accessibilityRole="button"
          accessibilityLabel={`${dhikr.transliteration}, ${count}${target ? ` / ${target}` : ''}`}
          accessibilityHint={t('tasbih.tapHint')}
          style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
          <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
            <Circle cx={size / 2} cy={size / 2} r={r} stroke={colors.surfaceAlt} strokeWidth={stroke} fill={colors.surface} />
            {target > 0 ? (
              <AnimatedCircle
                cx={size / 2}
                cy={size / 2}
                r={r}
                stroke={colors.primary}
                strokeWidth={stroke}
                fill="none"
                strokeLinecap="round"
                strokeDasharray={`${circumference} ${circumference}`}
                animatedProps={ringProps}
                transform={`rotate(-90 ${size / 2} ${size / 2})`}
              />
            ) : null}
          </Svg>
          <Text variant="display" tabular style={{ fontSize: 64, lineHeight: 72 }}>
            {count}
          </Text>
          <Text color="textMuted" tabular>
            {target > 0 ? `/ ${target}` : t('tasbih.free')}
          </Text>
          {rounds > 0 ? (
            <Text variant="caption" color="accent" style={{ marginTop: spacing.xs }}>
              {t('tasbih.rounds', { count: rounds + 1 })}
            </Text>
          ) : null}
        </Pressable>
      </Animated.View>

      <SegmentedControl
        accessibilityLabel={t('tasbih.target')}
        value={target}
        onChange={setTarget}
        options={TARGET_OPTIONS.map((v) => ({ value: v, label: v === 0 ? '∞' : String(v) }))}
      />

      <View style={styles.actions}>
        <Button label={t('tasbih.undo')} icon="arrow-undo" variant="secondary" onPress={undo} />
        <Button label={t('tasbih.reset')} icon="refresh" variant="ghost" onPress={confirmReset} />
      </View>

      <Text variant="caption" color="textMuted" align="center">
        {t('tasbih.lifetime', { count: totals[dhikrId] ?? 0 })}
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', gap: spacing.xs },
  chip: {
    minHeight: MIN_TOUCH,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
    borderWidth: 1,
    justifyContent: 'center',
  },
  actions: { flexDirection: 'row', justifyContent: 'center', gap: spacing.md },
});
