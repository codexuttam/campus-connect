import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated } from 'react-native';
import { useRouter } from 'expo-router';
import { theme } from '../theme';
import {
  MOTION_EASING,
  USE_NATIVE_DRIVER,
} from '../theme/motion';
import { AppText } from '../components/ui/AppText';
import {
  NiuCrestMark,
  ArchitecturalGridBackdrop,
  HolographicSheen,
} from '../components/motion';
import { useAuth } from '../hooks/useAuth';

/**
 * Splash Screen
 *
 * Choreographed entrance: architectural drafting grid, faceted NIU lozenge crest
 * settling into alignment, editorial Lora wordmark, and precision progress hairline.
 */
export default function SplashScreen() {
  const router = useRouter();
  const { status, isInitialized, initializeAuth } = useAuth();

  const sealOpacity = useRef(new Animated.Value(0)).current;
  const sealScale = useRef(new Animated.Value(0.86)).current;
  const sealRotate = useRef(new Animated.Value(-1)).current;
  const textOpacity = useRef(new Animated.Value(0)).current;
  const textY = useRef(new Animated.Value(12)).current;
  const progressWidth = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    initializeAuth();
  }, [initializeAuth]);

  useEffect(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.timing(sealOpacity, {
          toValue: 1,
          duration: 380,
          easing: MOTION_EASING.architectural,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.timing(sealScale, {
          toValue: 1,
          duration: 480,
          easing: MOTION_EASING.architectural,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.timing(sealRotate, {
          toValue: 0,
          duration: 520,
          easing: MOTION_EASING.architectural,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      ]),
      Animated.parallel([
        Animated.timing(textOpacity, {
          toValue: 1,
          duration: 340,
          easing: MOTION_EASING.architectural,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.timing(textY, {
          toValue: 0,
          duration: 360,
          easing: MOTION_EASING.architectural,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      ]),
    ]).start();

    Animated.timing(progressWidth, {
      toValue: 100,
      duration: 850,
      easing: MOTION_EASING.architectural,
      useNativeDriver: false,
    }).start();
  }, [sealOpacity, sealScale, sealRotate, textOpacity, textY, progressWidth]);

  useEffect(() => {
    if (!isInitialized) return;

    const timer = setTimeout(() => {
      switch (status) {
        case 'fully_onboarded':
          router.replace('/(tabs)');
          break;
        case 'registration_incomplete':
          router.replace('/(auth)/onboarding');
          break;
        case 'email_verification_pending':
          router.replace('/(auth)/verify-email');
          break;
        case 'college_verification_pending':
          router.replace('/(auth)/college-status');
          break;
        case 'unauthenticated':
        default:
          router.replace('/(auth)/welcome');
          break;
      }
    }, 880);

    return () => clearTimeout(timer);
  }, [isInitialized, status, router]);

  const rotation = sealRotate.interpolate({
    inputRange: [-1, 0],
    outputRange: ['-14deg', '0deg'],
  });

  const barWidth = progressWidth.interpolate({
    inputRange: [0, 100],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={styles.container}>
      <ArchitecturalGridBackdrop opacity={0.055} />

      <View style={styles.content}>
        <Animated.View
          style={[
            styles.emblemFrame,
            {
              opacity: sealOpacity,
              transform: [{ scale: sealScale }, { rotate: rotation }],
            },
          ]}
        >
          <HolographicSheen tint="rgba(100, 20, 38, 0.08)" duration={2200} />
          <NiuCrestMark size={54} animated />
        </Animated.View>

        <Animated.View
          style={[
            styles.wordmarkBlock,
            {
              opacity: textOpacity,
              transform: [{ translateY: textY }],
            },
          ]}
        >
          <AppText variant="captionMedium" color="secondary" style={styles.kicker}>
            NOIDA INTERNATIONAL UNIVERSITY
          </AppText>
          <AppText variant="display" serif color="primary" style={styles.brandTitle}>
            NIU Connect
          </AppText>
        </Animated.View>

        <View style={styles.progressTrack}>
          <Animated.View style={[styles.progressFill, { width: barWidth }]} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  content: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: theme.spacing.xl,
  },
  emblemFrame: {
    width: 84,
    height: 84,
    borderRadius: 22,
    backgroundColor: theme.colors.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: theme.spacing.xl,
    overflow: 'hidden',
    ...theme.shadows.card,
  },
  wordmarkBlock: {
    alignItems: 'center',
  },
  kicker: {
    letterSpacing: 1.8,
    marginBottom: 6,
    fontSize: 10.5,
  },
  brandTitle: {
    color: theme.colors.textPrimary,
    letterSpacing: -0.6,
  },
  progressTrack: {
    marginTop: theme.spacing.xxxl,
    width: 92,
    height: 2.5,
    borderRadius: 2,
    backgroundColor: theme.colors.border,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: theme.colors.maroon,
    borderRadius: 2,
  },
});
