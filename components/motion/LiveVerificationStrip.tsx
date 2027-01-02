import React, { useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, View, StyleProp, ViewStyle } from 'react-native';
import { AppText } from '../ui/AppText';
import { KineticPulseDot } from './BrandVisuals';
import { CharacterRing } from './CharacterRing';
import { computeRotatingPassCode } from '../../services/security';
import { theme } from '../../theme';
import { MOTION_SPRING, USE_NATIVE_DRIVER } from '../../theme/motion';
import { useReducedMotion } from './useReducedMotion';

export interface LiveVerificationStripProps {
  seed: string;
  label?: string;
  style?: StyleProp<ViewStyle>;
}

/**
 * LiveVerificationStrip
 *
 * Anti-spoof 30-second rotating verification code + radial SVG countdown gauge
 * for NIU Digital Student IDs and Event Passes so static screenshots cannot be
 * replayed at campus entry gates.
 */
export const LiveVerificationStrip: React.FC<LiveVerificationStripProps> = ({
  seed,
  label = 'LIVE GATE TOKEN',
  style,
}) => {
  const reducedMotion = useReducedMotion();
  const [passState, setPassState] = useState(() => computeRotatingPassCode(seed));
  const codeScale = useRef(new Animated.Value(1)).current;
  const prevCode = useRef(passState.code);

  useEffect(() => {
    setPassState(computeRotatingPassCode(seed));
    const interval = setInterval(() => {
      setPassState(computeRotatingPassCode(seed));
    }, 1000);
    return () => clearInterval(interval);
  }, [seed]);

  useEffect(() => {
    if (passState.code !== prevCode.current) {
      prevCode.current = passState.code;
      if (!reducedMotion) {
        codeScale.setValue(0.92);
        Animated.spring(codeScale, {
          toValue: 1,
          ...MOTION_SPRING.pop,
          useNativeDriver: USE_NATIVE_DRIVER,
        }).start();
      }
    }
  }, [passState.code, reducedMotion, codeScale]);

  const elapsed = passState.windowSeconds - passState.remainingSeconds;

  return (
    <View style={[styles.container, style]}>
      <View style={styles.leftCol}>
        <View style={styles.kickerRow}>
          <KineticPulseDot size={5} color={theme.colors.success} />
          <AppText variant="captionMedium" color="secondary" style={styles.kicker}>
            {label}
          </AppText>
        </View>
        <Animated.View style={{ transform: [{ scale: codeScale }] }}>
          <AppText variant="h3" style={styles.codeText}>
            {passState.code}
          </AppText>
        </Animated.View>
      </View>

      <View style={styles.rightCol}>
        <View style={styles.timerMeta}>
          <AppText variant="captionMedium" color="primary" style={styles.secondsText}>
            {passState.remainingSeconds}s
          </AppText>
          <AppText variant="caption" color="muted" style={styles.rotatesLabel}>
            Anti-screenshot
          </AppText>
        </View>
        <CharacterRing
          current={elapsed}
          max={passState.windowSeconds}
          size={26}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.colors.border,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  leftCol: {
    gap: 2,
  },
  kickerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  kicker: {
    fontSize: 9.5,
    letterSpacing: 0.9,
  },
  codeText: {
    color: theme.colors.maroon,
    letterSpacing: 2,
    fontVariant: ['tabular-nums'],
  },
  rightCol: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  timerMeta: {
    alignItems: 'flex-end',
  },
  secondsText: {
    fontVariant: ['tabular-nums'],
    fontSize: 12,
  },
  rotatesLabel: {
    fontSize: 9.5,
  },
});
