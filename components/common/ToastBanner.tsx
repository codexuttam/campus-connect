import React, { useEffect, useRef } from 'react';
import { View, Animated, Pressable, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CheckCircle2, Info, X } from 'lucide-react-native';
import { AppText } from '../ui/AppText';
import { NiuCrestMark } from '../motion/BrandVisuals';
import { useReducedMotion } from '../motion/useReducedMotion';
import { useUIStore } from '../../store/useUIStore';
import { theme } from '../../theme';
import {
  MOTION_EASING,
  MOTION_SPRING,
  USE_NATIVE_DRIVER,
} from '../../theme/motion';

/**
 * ToastBanner
 *
 * Minimal architectural floating feedback pill anchored below the top safe area.
 * Slides in with spring physics and sweeps a 2px progress hairline until dismissal.
 */
export const ToastBanner: React.FC = () => {
  const insets = useSafeAreaInsets();
  const reducedMotion = useReducedMotion();
  const toast = useUIStore((s) => s.toast);
  const hideToast = useUIStore((s) => s.hideToast);

  const translateY = useRef(new Animated.Value(-28)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.95)).current;
  const timerWidth = useRef(new Animated.Value(100)).current;

  useEffect(() => {
    if (!toast) return;

    translateY.setValue(reducedMotion ? 0 : -24);
    opacity.setValue(reducedMotion ? 1 : 0);
    scale.setValue(reducedMotion ? 1 : 0.96);
    timerWidth.setValue(100);

    const enterAnim = Animated.parallel([
      Animated.spring(translateY, {
        toValue: 0,
        ...MOTION_SPRING.sheet,
      }),
      Animated.spring(scale, {
        toValue: 1,
        ...MOTION_SPRING.sheet,
      }),
      Animated.timing(opacity, {
        toValue: 1,
        duration: 180,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
    ]);

    const barAnim = Animated.timing(timerWidth, {
      toValue: 0,
      duration: toast.durationMs,
      easing: MOTION_EASING.linear,
      useNativeDriver: false,
    });

    enterAnim.start();
    barAnim.start();

    const timeout = setTimeout(() => {
      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 0,
          duration: 180,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.timing(translateY, {
          toValue: -16,
          duration: 180,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      ]).start(() => {
        if (useUIStore.getState().toast?.id === toast.id) {
          hideToast();
        }
      });
    }, toast.durationMs);

    return () => {
      clearTimeout(timeout);
      enterAnim.stop();
      barAnim.stop();
    };
  }, [toast, hideToast, reducedMotion, translateY, opacity, scale, timerWidth]);

  if (!toast) return null;

  const accentColor =
    toast.tone === 'success'
      ? '#4ADE80'
      : toast.tone === 'info'
      ? '#60A5FA'
      : theme.colors.wine;

  const barWidth = timerWidth.interpolate({
    inputRange: [0, 100],
    outputRange: ['0%', '100%'],
  });

  return (
    <View
      pointerEvents="box-none"
      style={[styles.host, { top: Math.max(insets.top, 12) + 8 }]}
    >
      <Animated.View
        style={[
          styles.pill,
          {
            opacity,
            transform: [{ translateY }, { scale }],
          },
        ]}
      >
        <Pressable
          onPress={hideToast}
          style={styles.row}
          accessibilityRole="alert"
          accessibilityLabel={toast.text}
        >
          <View style={styles.iconWrap}>
            {toast.tone === 'success' ? (
              <CheckCircle2 size={15} color="#4ADE80" />
            ) : toast.tone === 'info' ? (
              <Info size={15} color="#60A5FA" />
            ) : (
              <NiuCrestMark size={16} inverted />
            )}
          </View>

          <AppText variant="captionMedium" style={styles.text} numberOfLines={2}>
            {toast.text}
          </AppText>

          <X size={14} color="rgba(255, 255, 255, 0.55)" />
        </Pressable>

        <View style={styles.progressTrack}>
          <Animated.View
            style={[
              styles.progressFill,
              { width: barWidth, backgroundColor: accentColor },
            ]}
          />
        </View>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  host: {
    position: 'absolute',
    left: 16,
    right: 16,
    zIndex: 999,
    alignItems: 'center',
  },
  pill: {
    maxWidth: 420,
    width: '100%',
    backgroundColor: '#202027',
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    overflow: 'hidden',
    ...theme.shadows.modal,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  iconWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 12.5,
    lineHeight: 17,
  },
  progressTrack: {
    height: 2,
    width: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  progressFill: {
    height: '100%',
  },
});
