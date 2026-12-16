import { CameraView, useCameraPermissions } from 'expo-camera';
import { useIsFocused } from 'expo-router';
import { useEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { useI18n } from '@/i18n';
import { radius, spacing, useTheme } from '@/theme';
import { Icon, MessageState, Text } from '@/ui';

import { angleDelta } from '../math';

/**
 * AR-style view: live camera with an arrow that points toward the Qibla
 * relative to where the phone is facing. Nothing is recorded or stored.
 */
export function QiblaCamera({ bearing, heading }: { bearing: number; heading: number | null }) {
  const { t } = useI18n();
  const { colors } = useTheme();
  const focused = useIsFocused();
  const [permission, requestPermission] = useCameraPermissions();

  const delta = heading == null ? 0 : angleDelta(heading, bearing);
  const aligned = heading != null && Math.abs(delta) <= 3;

  const rotation = useSharedValue(0);
  const last = useRef(0);
  useEffect(() => {
    last.current += angleDelta(last.current, delta);
    rotation.set(withSpring(last.current, { damping: 20, stiffness: 120 }));
  }, [delta, rotation]);
  const arrowStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${rotation.value}deg` }] }));

  if (!permission) return null;
  if (!permission.granted) {
    return (
      <MessageState
        icon="camera-outline"
        title={t('qibla.ar')}
        body={t('qibla.cameraPermission')}
        actionLabel={t('qibla.grantCamera')}
        onAction={() => void requestPermission()}
      />
    );
  }

  return (
    <View style={[styles.wrap, { borderColor: colors.border }]}>
      {focused ? <CameraView style={StyleSheet.absoluteFill} facing="back" /> : null}
      <View style={styles.overlay} pointerEvents="none">
        <Animated.View style={arrowStyle}>
          <Icon name="arrow-up-circle" size={140} rawColor={aligned ? colors.primary : colors.accent} />
        </Animated.View>
        <View style={[styles.label, { backgroundColor: colors.overlay }]}>
          <Text variant="bodyStrong" style={{ color: '#fff' }}>
            {heading == null ? t('qibla.noHeading') : aligned ? t('qibla.aligned') : `${Math.round(Math.abs(delta))}° ${delta > 0 ? t('qibla.turnRight') : t('qibla.turnLeft')}`}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { height: 460, borderRadius: radius.lg, overflow: 'hidden', borderWidth: StyleSheet.hairlineWidth, backgroundColor: '#000' },
  overlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center', gap: spacing.lg },
  label: { paddingHorizontal: spacing.lg, paddingVertical: spacing.sm, borderRadius: radius.pill },
});
