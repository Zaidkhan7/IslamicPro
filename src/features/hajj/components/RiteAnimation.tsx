import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';

import type { SceneId } from '@/content/hajj/guides';
import { useI18n } from '@/i18n';
import { MIN_TOUCH, palette, radius, spacing, useTheme } from '@/theme';
import { Icon, Text } from '@/ui';

import { countFrames, MotionContext, SCENES, STAGE, type Motion } from './scenes';

interface Props {
  scene: SceneId;
  caption: string;
}

/** Looping demonstration of one rite, with a pause button and a written description. */
export function RiteAnimation({ scene, caption }: Props) {
  const { colors } = useTheme();
  const { t, lang } = useI18n();
  const reduced = useReducedMotion();
  const [paused, setPaused] = useState(false);
  const { Art, countMs } = SCENES[scene];
  const motion: Motion = reduced ? 'still' : paused ? 'pause' : 'play';

  return (
    <View style={{ gap: spacing.sm }}>
      <View style={[styles.frame, { borderColor: colors.border }]}>
        <MotionContext.Provider value={motion}>
          <View style={styles.stage} pointerEvents="none" accessible accessibilityRole="image" accessibilityLabel={caption}>
            <Art ar={lang === 'ar'} />
          </View>
        </MotionContext.Provider>
        {countMs ? (
          <View style={styles.counter} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
            {[1, 2, 3, 4, 5, 6, 7].map((n) => (
              <View key={n} style={styles.dot}>
                {motion === 'still' ? null : (
                  <Animated.View
                    style={[
                      StyleSheet.absoluteFill,
                      styles.lit,
                      {
                        animationName: countFrames(n),
                        animationDuration: countMs,
                        animationIterationCount: 'infinite',
                        animationTimingFunction: 'linear',
                        animationPlayState: paused ? 'paused' : 'running',
                      },
                    ]}
                  />
                )}
                <Text variant="caption" maxFontSizeMultiplier={1} style={styles.number}>
                  {n}
                </Text>
              </View>
            ))}
          </View>
        ) : null}
        {reduced ? null : (
          <Pressable
            onPress={() => setPaused(!paused)}
            style={styles.pause}
            accessibilityRole="button"
            accessibilityLabel={paused ? t('hajj.play') : t('hajj.pause')}>
            <View style={styles.pauseIcon}>
              <Icon name={paused ? 'play' : 'pause'} size={15} rawColor={palette.emerald900} />
            </View>
          </Pressable>
        )}
      </View>
      <Text variant="caption" color="textMuted" align="center" style={lang === 'ar' ? { writingDirection: 'ltr' } : null}>
        {caption}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  // The scenes are drawn for a light background, in both themes.
  frame: { borderRadius: radius.lg, borderWidth: StyleSheet.hairlineWidth, overflow: 'hidden', alignItems: 'center', backgroundColor: '#E3EBD6' },
  stage: { width: STAGE.width, height: STAGE.height },
  counter: { flexDirection: 'row', gap: spacing.sm, paddingVertical: spacing.sm },
  dot: { width: 24, height: 24, borderRadius: 12, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', backgroundColor: palette.white },
  lit: { backgroundColor: palette.gold300 },
  number: { color: palette.emerald900, fontWeight: '700', fontSize: 13, lineHeight: 18 },
  pause: { position: 'absolute', top: 0, end: 0, width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' },
  pauseIcon: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.85)' },
});
